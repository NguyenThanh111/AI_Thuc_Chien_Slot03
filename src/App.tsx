import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { features } from "./data";
import { isSupabaseConfigured, supabase } from "./lib/supabase";
import { getDayBoundsVN, getTodayVN, mapSupabaseError } from "./lib/time";
import type {
  BookingPrefill,
  MyBooking,
  PublicBooking,
  Room,
  View,
} from "./types/booking";
import { Icon } from "./components/Icons";
import { LoginView } from "./components/LoginView";
import { ScheduleView } from "./components/ScheduleView";
import { BookingDialog } from "./components/BookingDialog";
import { MyBookingsView } from "./components/MyBookingsView";
import "./App.css";

gsap.registerPlugin(ScrollTrigger);

const SHOWCASE_ROOMS = [
  {
    id: "a",
    name: "Phòng A",
    capacity: "06 chỗ",
    location: "Khu A · Tầng 2",
    summary:
      "Không gian thảo luận nhóm với bảng kính rộng, ánh sáng tự nhiên và bàn gỗ sồi cho nhóm 4–6 sinh viên.",
    image: "/images/room-a.jpg",
    alt: "Phòng học nhóm Phòng A sức chứa 6 chỗ tại Tầng 2",
  },
  {
    id: "b",
    name: "Phòng B",
    capacity: "10 chỗ",
    location: "Khu Thư viện · Tầng 2",
    summary:
      "Phòng studio lớn phù hợp họp dự án, chạy sprint review hoặc thuyết trình nhóm với tấm tiêu âm kiến trúc.",
    image: "/images/studio-hero.jpg",
    alt: "Phòng học nhóm lớn Phòng B sức chứa 10 chỗ tại Tầng 2",
  },
  {
    id: "c",
    name: "Phòng C",
    capacity: "04 chỗ",
    location: "Khu Yên tĩnh · Tầng 3",
    summary:
      "Khoang học yên tĩnh tách biệt, phù hợp ôn thi chuyên sâu hoặc làm việc cặp đôi cần tập trung cao độ.",
    image: "/images/room-c.jpg",
    alt: "Khoang học yên tĩnh Phòng C sức chứa 4 chỗ tại Tầng 3",
  },
] as const;

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Xác thực bằng tài khoản sinh viên",
    description:
      "Đăng nhập qua Supabase Auth để mọi lượt đặt phòng gắn đúng danh tính, không dùng tài khoản chung.",
    icon: "user-check" as const,
  },
  {
    step: "02",
    title: "Tra cứu khung giờ trống theo ngày",
    description:
      "Quan sát lưới 10 khung giờ 08:00–18:00 theo múi giờ Asia/Ho_Chi_Minh. Mục đích của người khác được ẩn thành Bận.",
    icon: "calendar" as const,
  },
  {
    step: "03",
    title: "Đặt lịch an toàn, chặn trùng tại database",
    description:
      "Chọn khung bước 15 phút, tối đa 4 giờ. Ràng buộc EXCLUDE trên Postgres đảm bảo không có hai lịch chồng nhau.",
    icon: "shield" as const,
  },
  {
    step: "04",
    title: "Theo dõi và hủy chủ động trong Lịch của tôi",
    description:
      "Xem toàn bộ lịch đang hoạt động và lịch đã hủy. Hủy lịch giải phóng khung giờ ngay lập tức và vẫn giữ lịch sử.",
    icon: "bookmark" as const,
  },
] as const;

const FALLBACK_ROOMS: Room[] = [
  { id: "a", name: "Phòng A", capacity: 6, location: "Tầng 2", sort_order: 1 },
  { id: "b", name: "Phòng B", capacity: 10, location: "Tầng 2", sort_order: 2 },
  { id: "c", name: "Phòng C", capacity: 4, location: "Tầng 3", sort_order: 3 },
];

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [view, setView] = useState<View>("login");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Schedule state
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState("all");
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayVN());
  const [scheduleBookings, setScheduleBookings] = useState<PublicBooking[]>([]);
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [scheduleError, setScheduleError] = useState("");
  const [scheduleNotice, setScheduleNotice] = useState("");

  // My bookings state
  const [myBookings, setMyBookings] = useState<MyBooking[]>([]);
  const [myLoading, setMyLoading] = useState(false);
  const [myError, setMyError] = useState("");
  const [myNotice, setMyNotice] = useState("");

  // Booking dialog state (ADR-04 P1)
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogPrefill, setDialogPrefill] = useState<BookingPrefill | null>(
    null,
  );
  const dialogTriggerRef = useRef<HTMLElement | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);

  // 1. Auth session bootstrap (AC-AUTH-1..3)
  useEffect(() => {
    let active = true;

    async function initAuth() {
      if (!isSupabaseConfigured) {
        if (active) {
          setSession(null);
          setView("login");
          setAuthReady(true);
        }
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (!active) return;

      const currentSession = data.session ?? null;
      setSession(currentSession);
      setView(currentSession ? "overview" : "login");
      setAuthReady(true);
    }

    initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) {
        setView((prev) => (prev === "login" ? "schedule" : prev));
      } else {
        setRooms([]);
        setScheduleBookings([]);
        setMyBookings([]);
        setDialogOpen(false);
        setMobileMenuOpen(false);
        setView("login");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // 2. Fetch public schedule for selectedDate ONLY when authenticated (AC-SCH-1..4, AC-PRIV-1)
  const fetchSchedule = useCallback(
    async (dateStr: string) => {
      if (!session) return;
      setScheduleLoading(true);
      setScheduleError("");
      try {
        const { startIso, endIso } = getDayBoundsVN(dateStr);
        const { data, error } = await supabase
          .from("bookings_public")
          .select("id, room_id, starts_at, ends_at, status, purpose, is_owner")
          .gte("starts_at", startIso)
          .lt("starts_at", endIso)
          .order("starts_at", { ascending: true });

        if (error) {
          setScheduleError(mapSupabaseError(error));
          return;
        }
        setScheduleBookings((data as PublicBooking[]) ?? []);
      } catch {
        setScheduleError(
          "Không thể tải bảng lịch phòng. Vui lòng kiểm tra kết nối mạng.",
        );
      } finally {
        setScheduleLoading(false);
      }
    },
    [session],
  );

  // 4. Fetch current user's own bookings (active + cancelled, starts_at ASC — AC-MY-1..3)
  const fetchMyBookings = useCallback(async () => {
    if (!session) return;
    setMyLoading(true);
    setMyError("");
    try {
      const { data, error } = await supabase
        .from("bookings")
        .select(
          "id, room_id, owner_id, purpose, starts_at, ends_at, status, created_at, cancelled_at",
        )
        .eq("owner_id", session.user.id)
        .order("starts_at", { ascending: true });

      if (error) {
        setMyError(mapSupabaseError(error));
        return;
      }
      setMyBookings((data as MyBooking[]) ?? []);
    } catch {
      setMyError(
        "Không thể tải danh sách lịch của bạn. Vui lòng kiểm tra kết nối mạng.",
      );
    } finally {
      setMyLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (!session) return;
    let active = true;
    async function load() {
      const { data, error } = await supabase
        .from("rooms")
        .select("id, name, capacity, location, sort_order")
        .order("sort_order", { ascending: true });
      if (!active) return;
      if (error) {
        setRooms(FALLBACK_ROOMS);
        return;
      }
      setRooms((data as Room[]) ?? FALLBACK_ROOMS);
    }
    void load();
    return () => {
      active = false;
    };
  }, [session]);

  useEffect(() => {
    if (!session || view !== "schedule") return;
    let active = true;
    async function load() {
      setScheduleLoading(true);
      setScheduleError("");
      try {
        const { startIso, endIso } = getDayBoundsVN(selectedDate);
        const { data, error } = await supabase
          .from("bookings_public")
          .select("id, room_id, starts_at, ends_at, status, purpose, is_owner")
          .gte("starts_at", startIso)
          .lt("starts_at", endIso)
          .order("starts_at", { ascending: true });
        if (!active) return;
        if (error) {
          setScheduleError(mapSupabaseError(error));
          return;
        }
        setScheduleBookings((data as PublicBooking[]) ?? []);
      } catch {
        if (active) {
          setScheduleError(
            "Không thể tải bảng lịch phòng. Vui lòng kiểm tra kết nối mạng.",
          );
        }
      } finally {
        if (active) {
          setScheduleLoading(false);
        }
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [session, view, selectedDate]);

  useEffect(() => {
    if (!session || view !== "my-bookings") return;
    const userId = session.user.id;
    let active = true;
    async function load() {
      setMyLoading(true);
      setMyError("");
      try {
        const { data, error } = await supabase
          .from("bookings")
          .select(
            "id, room_id, owner_id, purpose, starts_at, ends_at, status, created_at, cancelled_at",
          )
          .eq("owner_id", userId)
          .order("starts_at", { ascending: true });
        if (!active) return;
        if (error) {
          setMyError(mapSupabaseError(error));
          return;
        }
        setMyBookings((data as MyBooking[]) ?? []);
      } catch {
        if (active) {
          setMyError(
            "Không thể tải danh sách lịch của bạn. Vui lòng kiểm tra kết nối mạng.",
          );
        }
      } finally {
        if (active) {
          setMyLoading(false);
        }
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [session, view]);

  // 5. GSAP subtle motion with prefers-reduced-motion guard
  useLayoutEffect(() => {
    if (!authReady) return;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (view === "overview") {
          gsap.from(".js-hero-item", {
            y: 22,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform,opacity",
          });
        }

        gsap.utils.toArray<HTMLElement>(".js-reveal").forEach((el) => {
          gsap.from(el, {
            y: 24,
            opacity: 0,
            duration: 0.65,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              once: true,
            },
          });
        });

        gsap.utils.toArray<HTMLElement>(".js-stagger-group").forEach((group) => {
          const items = group.querySelectorAll(".js-stagger-item");
          if (!items.length) return;
          gsap.from(items, {
            y: 26,
            opacity: 0,
            duration: 0.6,
            stagger: 0.09,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: group,
              start: "top 86%",
              once: true,
            },
          });
        });
      });
    }, rootRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, [view, authReady]);

  function navigateTo(nextView: View, roomFilter?: string) {
    setMobileMenuOpen(false);
    if ((nextView === "schedule" || nextView === "my-bookings") && !session) {
      setView("login");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (roomFilter !== undefined) {
      setSelectedRoom(roomFilter);
    }
    setView(nextView);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleOpenBooking(
    prefill?: BookingPrefill,
    triggerEl?: HTMLElement | null,
  ) {
    if (!session) {
      setView("login");
      return;
    }
    dialogTriggerRef.current = triggerEl ?? (document.activeElement as HTMLElement);
    setDialogPrefill(prefill ?? { date: selectedDate });
    setDialogOpen(true);
  }

  function handleCloseBooking() {
    setDialogOpen(false);
    requestAnimationFrame(() => {
      dialogTriggerRef.current?.focus();
    });
  }

  async function handleBookingCreated(createdDate: string) {
    setDialogOpen(false);
    setSelectedDate(createdDate);
    setScheduleNotice("Đã đặt phòng");
    setMyNotice("Đã đặt phòng");

    await Promise.all([fetchSchedule(createdDate), fetchMyBookings()]);

    if (view !== "schedule" && view !== "my-bookings") {
      setView("schedule");
    }

    requestAnimationFrame(() => {
      dialogTriggerRef.current?.focus();
    });
  }

  async function handleBookingCancelled() {
    setMyNotice("Đã hủy lịch đặt phòng");
    setScheduleNotice("Đã hủy lịch và giải phóng khung giờ");
    await Promise.all([fetchMyBookings(), fetchSchedule(selectedDate)]);
  }

  async function handleSignOut() {
    setMobileMenuOpen(false);
    await supabase.auth.signOut();
    setSession(null);
    setView("login");
  }

  const activeRooms = rooms.length > 0 ? rooms : FALLBACK_ROOMS;

  return (
    <div className="rb-page" ref={rootRef}>
      <header className="rb-header">
        <div className="rb-container rb-header-inner">
          <div className="rb-header-left">
            <button
              type="button"
              className="rb-logo"
              onClick={() => navigateTo(session ? "overview" : "login")}
            >
              RoomBook<span>.</span>
            </button>

            <nav className="rb-nav" aria-label="Điều hướng chính">
              <button
                type="button"
                className={`rb-nav-link ${view === "overview" ? "active" : ""}`}
                onClick={() => navigateTo("overview")}
              >
                Tổng quan
              </button>
              <button
                type="button"
                className={`rb-nav-link ${view === "schedule" ? "active" : ""}`}
                onClick={() => navigateTo("schedule", "all")}
              >
                Lịch phòng
              </button>
              {session && (
                <button
                  type="button"
                  className={`rb-nav-link ${view === "my-bookings" ? "active" : ""}`}
                  onClick={() => navigateTo("my-bookings")}
                >
                  Lịch của tôi
                </button>
              )}
              <button
                type="button"
                className={`rb-nav-link ${view === "learning" ? "active" : ""}`}
                onClick={() => navigateTo("learning")}
              >
                Lộ trình
              </button>
            </nav>
          </div>

          <div className="rb-header-right">
            {session ? (
              <>
                <span className="rb-user-email" title={session.user.email}>
                  {session.user.email}
                </span>
                <button
                  type="button"
                  className="rb-btn rb-btn-navy rb-header-cta"
                  onClick={(e) =>
                    handleOpenBooking({ date: selectedDate }, e.currentTarget)
                  }
                >
                  Đặt phòng
                </button>
                <button
                  type="button"
                  className="rb-btn rb-btn-outline rb-logout-btn"
                  onClick={handleSignOut}
                  aria-label="Đăng xuất"
                >
                  <Icon name="logout" size={16} />
                  <span>Đăng xuất</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                className="rb-btn rb-btn-navy"
                onClick={() => navigateTo("login")}
              >
                Đăng nhập
              </button>
            )}

            <button
              type="button"
              className="rb-icon-btn rb-mobile-menu-btn"
              aria-label={mobileMenuOpen ? "Đóng menu" : "Mở menu điều hướng"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              <Icon name={mobileMenuOpen ? "close" : "menu"} size={20} />
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="rb-mobile-drawer">
            <div className="rb-container rb-mobile-drawer-inner">
              <button
                type="button"
                className={`rb-mobile-link ${view === "overview" ? "active" : ""}`}
                onClick={() => navigateTo("overview")}
              >
                Tổng quan
              </button>
              <button
                type="button"
                className={`rb-mobile-link ${view === "schedule" ? "active" : ""}`}
                onClick={() => navigateTo("schedule", "all")}
              >
                Lịch phòng
              </button>
              {session && (
                <button
                  type="button"
                  className={`rb-mobile-link ${view === "my-bookings" ? "active" : ""}`}
                  onClick={() => navigateTo("my-bookings")}
                >
                  Lịch của tôi
                </button>
              )}
              <button
                type="button"
                className={`rb-mobile-link ${view === "learning" ? "active" : ""}`}
                onClick={() => navigateTo("learning")}
              >
                Lộ trình
              </button>

              <div className="rb-mobile-drawer-foot">
                {session ? (
                  <>
                    <div className="rb-mobile-email">{session.user.email}</div>
                    <div className="rb-mobile-actions">
                      <button
                        type="button"
                        className="rb-btn rb-btn-navy"
                        onClick={(e) => {
                          setMobileMenuOpen(false);
                          handleOpenBooking(
                            { date: selectedDate },
                            e.currentTarget,
                          );
                        }}
                      >
                        Đặt phòng
                      </button>
                      <button
                        type="button"
                        className="rb-btn rb-btn-outline"
                        onClick={handleSignOut}
                      >
                        <Icon name="logout" size={16} />
                        <span>Đăng xuất</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <button
                    type="button"
                    className="rb-btn rb-btn-navy rb-btn-full"
                    onClick={() => navigateTo("login")}
                  >
                    Đăng nhập
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="rb-main">
        <div className="rb-container">
          {!authReady ? (
            <div className="rb-auth-skeleton" aria-hidden="true">
              <div className="rb-skeleton rb-skeleton-hero" />
              <div className="rb-skeleton rb-skeleton-card" />
            </div>
          ) : view === "login" && !session ? (
            <LoginView
              onSuccess={(nextSession) => {
                if (nextSession) setSession(nextSession);
                setSelectedRoom("all");
                setView("schedule");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          ) : view === "overview" ? (
            <div className="rb-stack">
              {/* 1. Asymmetric Editorial Hero with Inline Image Typography */}
              <section className="rb-hero-asymmetric">
                <div className="rb-hero-copy">
                  <div className="rb-eyebrow js-hero-item">
                    <span className="rb-live-dot" aria-hidden="true" />
                    <span>Campus Study Spaces · 08:00–18:00</span>
                  </div>

                  <h1 className="rb-hero-headline js-hero-item">
                    Đặt đúng{" "}
                    <span className="rb-inline-thumb">
                      <img
                        src="/images/room-a.jpg"
                        alt="Không gian Phòng A"
                        width={108}
                        height={60}
                      />
                    </span>{" "}
                    phòng học cho mỗi{" "}
                    <span className="rb-inline-thumb">
                      <img
                        src="/images/room-c.jpg"
                        alt="Khoang học Phòng C"
                        width={108}
                        height={60}
                      />
                    </span>{" "}
                    buổi làm việc nhóm.
                  </h1>

                  <p className="rb-hero-sub js-hero-item">
                    RoomBook kết nối trực tiếp lịch trống ba phòng học trong
                    khuôn viên, chặn trùng khung giờ tại tầng cơ sở dữ liệu và
                    giúp sinh viên quản lý toàn bộ lịch đã đặt tại một nơi.
                  </p>

                  <div className="rb-hero-cta-row js-hero-item">
                    <button
                      type="button"
                      className="rb-btn rb-btn-navy"
                      onClick={(e) =>
                        session
                          ? navigateTo("schedule", "all")
                          : handleOpenBooking(undefined, e.currentTarget)
                      }
                    >
                      <span>{session ? "Mở bảng lịch phòng" : "Đặt phòng ngay"}</span>
                      <Icon name="arrow" size={16} />
                    </button>
                  </div>

                  <dl className="rb-hero-facts js-hero-item">
                    <div>
                      <dt>Không gian</dt>
                      <dd className="rb-mono-inline">03 phòng</dd>
                    </div>
                    <div>
                      <dt>Giờ mở cửa</dt>
                      <dd className="rb-mono-inline">08:00–18:00</dd>
                    </div>
                    <div>
                      <dt>Bước đặt</dt>
                      <dd className="rb-mono-inline">15 phút</dd>
                    </div>
                    <div>
                      <dt>Giới hạn</dt>
                      <dd className="rb-mono-inline">Tối đa 04 giờ</dd>
                    </div>
                  </dl>
                </div>

                <div className="rb-hero-media js-hero-item">
                  <figure className="rb-hero-figure">
                    <img
                      src="/images/studio-hero.jpg"
                      alt="Phòng studio học nhóm ngập ánh sáng tự nhiên tại Phòng B"
                    />
                    <figcaption className="rb-hero-caption">
                      <span className="rb-mono-inline">PHÒNG B · TẦNG 2</span>
                      <span>10 chỗ ngồi · Khu Thư viện</span>
                    </figcaption>
                  </figure>
                </div>
              </section>

              {/* 2. Architectural Rooms Showcase — Asymmetric 2-column layout, zero text over images */}
              <section id="rooms-showcase" className="rb-section-band js-reveal">
                <div className="rb-section-head">
                  <div>
                    <div className="rb-eyebrow">
                      <span className="rb-eyebrow-line" />
                      <span>Danh mục phòng học</span>
                    </div>
                    <h2 className="rb-h2">Ba không gian thiết kế cho từng quy mô nhóm.</h2>
                  </div>
                  <p className="rb-lead">
                    Chọn phòng phù hợp với số lượng thành viên và tính chất buổi
                    học. Nhấn vào từng phòng để xem trực tiếp các khung giờ trống
                    trong ngày.
                  </p>
                </div>

                <div className="rb-rooms-editorial js-stagger-group">
                  {SHOWCASE_ROOMS.map((item, idx) => (
                    <article
                      key={item.id}
                      className={`rb-room-editorial-card js-stagger-item ${
                        idx === 0 ? "is-featured" : ""
                      }`}
                    >
                      <div className="rb-room-photo-frame">
                        <img src={item.image} alt={item.alt} />
                      </div>
                      <div className="rb-room-body">
                        <div className="rb-room-meta-row">
                          <span className="rb-mono-tag">{item.capacity}</span>
                          <span className="rb-room-loc">
                            <Icon name="pin" size={14} />
                            <span>{item.location}</span>
                          </span>
                        </div>
                        <h3>{item.name}</h3>
                        <p>{item.summary}</p>
                        <button
                          type="button"
                          className="rb-text-action"
                          onClick={() => navigateTo("schedule", item.id)}
                        >
                          <span>Xem lịch {item.name}</span>
                          <Icon name="arrow" size={15} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              {/* 3. Asymmetric 2-Column Zig-Zag Workflow (replaces 3-equal-card rows) */}
              <section className="rb-workflow-section js-reveal">
                <div className="rb-workflow-intro">
                  <div className="rb-eyebrow">
                    <span className="rb-eyebrow-line" />
                    <span>Vận hành rõ ràng</span>
                  </div>
                  <h2 className="rb-h2">
                    Mọi quy tắc đặt phòng được bảo đảm từ giao diện đến Postgres.
                  </h2>
                  <p className="rb-lead">
                    Thay vì hỏi nhau trong nhóm chat rồi phát hiện trùng giờ khi
                    đến cửa, RoomBook chuẩn hóa toàn bộ vòng đời một lượt đặt
                    phòng theo đặc tả đã chốt.
                  </p>
                </div>

                <div className="rb-workflow-list js-stagger-group">
                  {WORKFLOW_STEPS.map((item) => (
                    <article
                      key={item.step}
                      className="rb-workflow-row js-stagger-item"
                    >
                      <div className="rb-workflow-num rb-mono-inline">
                        {item.step}
                      </div>
                      <div className="rb-workflow-icon" aria-hidden="true">
                        <Icon name={item.icon} size={20} />
                      </div>
                      <div className="rb-workflow-content">
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          ) : view === "schedule" && session ? (
            <ScheduleView
              rooms={activeRooms}
              bookings={scheduleBookings}
              selectedDate={selectedDate}
              selectedRoom={selectedRoom}
              loading={scheduleLoading}
              error={scheduleError}
              notice={scheduleNotice}
              onDismissNotice={() => setScheduleNotice("")}
              onDateChange={setSelectedDate}
              onRoomChange={setSelectedRoom}
              onOpenBooking={handleOpenBooking}
              onRefresh={() => fetchSchedule(selectedDate)}
            />
          ) : view === "my-bookings" && session ? (
            <MyBookingsView
              bookings={myBookings}
              rooms={activeRooms}
              loading={myLoading}
              error={myError}
              notice={myNotice}
              onDismissNotice={() => setMyNotice("")}
              onOpenBooking={(triggerEl) =>
                handleOpenBooking({ date: selectedDate }, triggerEl)
              }
              onCancelled={handleBookingCancelled}
              onRefresh={fetchMyBookings}
            />
          ) : (
            <div className="rb-stack" style={{ gap: 48 }}>
              <div className="rb-subpage-head js-reveal">
                <div className="rb-subpage-head-main">
                  <div className="rb-eyebrow">
                    <span className="rb-eyebrow-line" />
                    <span>Kiến trúc &amp; Lộ trình Slot 3–4</span>
                  </div>
                  <h1>Từ đặc tả Spec-v1 đến sản phẩm chạy thật.</h1>
                  <p>
                    RoomBook triển khai đầy đủ 8 yêu cầu bắt buộc (R1–R8) trên
                    nền React + TypeScript, Supabase Postgres (RLS, GiST EXCLUDE,
                    RPC) và Vercel.
                  </p>
                </div>
              </div>

              <section className="rb-roadmap-split js-stagger-group">
                <article className="rb-roadmap-card js-stagger-item">
                  <span className="rb-mono-tag">SLOT 3 · SPEC-V1</span>
                  <h2>Đặc tả nghiệp vụ &amp; hợp đồng dữ liệu</h2>
                  <p>
                    Chốt PRD, 8 user story kèm Acceptance Criteria kiểm chứng
                    được, 6 ADR kiến trúc và ma trận Traceability.
                  </p>
                  <ul>
                    <li>Xác thực Supabase Auth (email + mật khẩu)</li>
                    <li>Khung giờ 08:00–18:00, bước 15 phút, tối đa 4 giờ</li>
                    <li>Chống trùng bằng EXCLUDE USING gist trên DB</li>
                    <li>Che mục đích bằng view bookings_public</li>
                  </ul>
                </article>

                <article className="rb-roadmap-card js-stagger-item">
                  <span className="rb-mono-tag">SLOT 4 · MVP-V1</span>
                  <h2>Triển khai xuyên suốt UI–API–DB &amp; Deploy</h2>
                  <p>
                    Kết nối giao diện thật với Supabase Cloud, chạy kiểm thử SQL
                    + đồng thời 2 luồng song song và xuất bản lên Vercel.
                  </p>
                  <ul>
                    <li>Dialog đặt phòng &amp; kiểm tra lỗi tức thời</li>
                    <li>Lịch của tôi gồm lịch active và lịch đã hủy</li>
                    <li>Hủy lịch mềm bảo toàn bản ghi, chỉ chủ lịch được hủy</li>
                    <li>Kiểm chứng persistence sau F5 và URL production</li>
                  </ul>
                </article>
              </section>

              <section className="js-reveal">
                <div className="rb-eyebrow">
                  <span className="rb-eyebrow-line" />
                  <span>Phạm vi 6 mô-đun cốt lõi</span>
                </div>
                <h2 className="rb-h2">Các khả năng đã kết nối dữ liệu thật.</h2>
                <div className="rb-feature-ledger js-stagger-group">
                  {features.map((item, idx) => (
                    <article
                      key={item.title}
                      className="rb-feature-ledger-row js-stagger-item"
                    >
                      <span className="rb-mono-tag">
                        0{idx + 1}
                      </span>
                      <div>
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>
                      </div>
                      <span className="rb-feature-status">Đã triển khai</span>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </main>

      <footer className="rb-footer">
        <div className="rb-container">
          <div className="rb-footer-grid">
            <div>
              <div className="rb-logo" style={{ marginBottom: 12 }}>
                RoomBook<span>.</span>
              </div>
              <p className="rb-footer-desc">
                Nền tảng tra cứu lịch trống và đặt phòng học nhóm trong khuôn
                viên trường. Vận hành trên Supabase Postgres và Vercel.
              </p>
            </div>

            <div>
              <h4>Danh mục phòng</h4>
              <ul>
                <li>Phòng A · 06 chỗ · Tầng 2</li>
                <li>Phòng B · 10 chỗ · Tầng 2</li>
                <li>Phòng C · 04 chỗ · Tầng 3</li>
              </ul>
            </div>

            <div>
              <h4>Điều hướng</h4>
              <ul>
                <li>
                  <button
                    type="button"
                    className="rb-footer-link"
                    onClick={() => navigateTo("overview")}
                  >
                    Tổng quan
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="rb-footer-link"
                    onClick={() => navigateTo("schedule", "all")}
                  >
                    Lịch phòng
                  </button>
                </li>
                {session && (
                  <li>
                    <button
                      type="button"
                      className="rb-footer-link"
                      onClick={() => navigateTo("my-bookings")}
                    >
                      Lịch của tôi
                    </button>
                  </li>
                )}
                <li>
                  <button
                    type="button"
                    className="rb-footer-link"
                    onClick={() => navigateTo("learning")}
                  >
                    Lộ trình
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="rb-footer-bottom">
            <span>© 2026 RoomBook · Campus Room Booking</span>
            <span className="rb-mono-inline">
              Asia/Ho_Chi_Minh · 08:00–18:00 · Supabase + Vercel
            </span>
          </div>
        </div>
      </footer>

      {session && dialogOpen && (
        <BookingDialog
          rooms={activeRooms}
          prefill={dialogPrefill}
          onClose={handleCloseBooking}
          onCreated={handleBookingCreated}
        />
      )}
    </div>
  );
}

export default App;
