import { useState } from "react";
import { supabase } from "../lib/supabase";
import {
  formatDateTimeVN,
  formatDateVN,
  formatTimeRangeVN,
  mapSupabaseError,
} from "../lib/time";
import type { MyBooking, Room } from "../types/booking";
import { Icon } from "./Icons";

interface MyBookingsViewProps {
  bookings: MyBooking[];
  rooms: Room[];
  loading: boolean;
  error: string;
  notice: string;
  onDismissNotice: () => void;
  onOpenBooking: (triggerEl?: HTMLElement | null) => void;
  onCancelled: () => void;
  onRefresh: () => void;
}

export function MyBookingsView({
  bookings,
  rooms,
  loading,
  error,
  notice,
  onDismissNotice,
  onOpenBooking,
  onCancelled,
  onRefresh,
}: MyBookingsViewProps) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState("");

  const roomMap = new Map(rooms.map((r) => [r.id, r]));

  async function handleConfirmCancel(bookingId: string) {
    setCancelError("");
    setCancellingId(bookingId);
    try {
      const { error: rpcError } = await supabase.rpc("cancel_booking", {
        p_id: bookingId,
      });

      if (rpcError) {
        setCancelError(mapSupabaseError(rpcError));
        return;
      }

      setConfirmingId(null);
      onCancelled();
    } catch {
      setCancelError(
        "Không thể kết nối tới máy chủ để hủy lịch. Vui lòng thử lại.",
      );
    } finally {
      setCancellingId(null);
    }
  }

  const activeCount = bookings.filter((b) => b.status === "active").length;
  const cancelledCount = bookings.filter((b) => b.status === "cancelled").length;

  return (
    <div className="rb-subpage-wrap">
      <div className="rb-subpage-head">
        <div className="rb-subpage-head-main">
          <div className="rb-eyebrow">
            <span className="rb-eyebrow-line" />
            <span>Sổ lịch cá nhân</span>
          </div>
          <h1>Lịch của tôi</h1>
          <p>
            Danh sách toàn bộ lịch do bạn đặt (gồm lịch đang hoạt động và lịch
            đã hủy), sắp xếp theo thời gian bắt đầu tăng dần.
          </p>
        </div>

        <div className="rb-subpage-head-cta">
          <button
            type="button"
            className="rb-btn rb-btn-navy"
            onClick={(e) => onOpenBooking(e.currentTarget)}
          >
            <Icon name="plus" size={16} />
            <span>Đặt phòng</span>
          </button>
        </div>
      </div>

      {!loading && bookings.length > 0 && (
        <div className="rb-ledger-summary">
          <div>
            <span className="rb-ledger-summary-label">Đang hoạt động</span>
            <strong className="rb-mono-inline">{activeCount}</strong>
          </div>
          <div>
            <span className="rb-ledger-summary-label">Đã hủy</span>
            <strong className="rb-mono-inline">{cancelledCount}</strong>
          </div>
          <div>
            <span className="rb-ledger-summary-label">Tổng số lịch</span>
            <strong className="rb-mono-inline">{bookings.length}</strong>
          </div>
        </div>
      )}

      {notice && (
        <div className="rb-notice" role="status">
          <span className="rb-notice-inner">
            <Icon name="check" size={16} />
            <span>{notice}</span>
          </span>
          <button
            type="button"
            aria-label="Đóng thông báo"
            onClick={onDismissNotice}
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      )}

      {(error || cancelError) && (
        <div className="rb-notice rb-notice-error" role="alert">
          <span className="rb-notice-inner">
            <Icon name="alert" size={16} />
            <span>{cancelError || error}</span>
          </span>
          {error && (
            <button
              type="button"
              className="rb-btn rb-btn-outline rb-btn-sm"
              onClick={onRefresh}
            >
              Thử lại
            </button>
          )}
        </div>
      )}

      {loading ? (
        <div className="rb-ledger-card" aria-hidden="true">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="rb-ledger-row">
              <div className="rb-skeleton rb-skeleton-title" />
              <div className="rb-skeleton rb-skeleton-sub" />
              <div className="rb-skeleton rb-skeleton-btn" />
            </div>
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rb-empty-state">
          <svg
            width="88"
            height="88"
            viewBox="0 0 88 88"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="12"
              y="18"
              width="64"
              height="54"
              rx="12"
              stroke="#1D2B44"
              strokeWidth="2"
              fill="#F8F9FA"
            />
            <line
              x1="12"
              y1="34"
              x2="76"
              y2="34"
              stroke="#1D2B44"
              strokeWidth="2"
            />
            <line
              x1="28"
              y1="10"
              x2="28"
              y2="24"
              stroke="#1D2B44"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line
              x1="60"
              y1="10"
              x2="60"
              y2="24"
              stroke="#1D2B44"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <rect
              x="24"
              y="44"
              width="16"
              height="10"
              rx="3"
              fill="#E2E8F0"
            />
            <rect
              x="48"
              y="44"
              width="16"
              height="10"
              rx="3"
              fill="#1D2B44"
              fillOpacity="0.18"
            />
            <line
              x1="24"
              y1="62"
              x2="52"
              y2="62"
              stroke="#94A3B8"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <h2>Bạn chưa có lịch đặt phòng nào</h2>
          <p>
            Chọn phòng học và khung giờ trống từ 08:00 đến 18:00 để giữ chỗ cho
            buổi học nhóm tiếp theo.
          </p>
          <button
            type="button"
            className="rb-btn rb-btn-navy"
            onClick={(e) => onOpenBooking(e.currentTarget)}
          >
            <Icon name="plus" size={16} />
            <span>Đặt phòng</span>
          </button>
        </div>
      ) : (
        <div className="rb-ledger-card">
          {bookings.map((booking) => {
            const roomInfo = roomMap.get(booking.room_id);
            const isCancelled = booking.status === "cancelled";
            const isConfirming = confirmingId === booking.id;
            const isCancelling = cancellingId === booking.id;

            return (
              <article
                key={booking.id}
                className={`rb-ledger-row ${isCancelled ? "is-cancelled" : ""}`}
                data-booking-id={booking.id}
                data-status={booking.status}
              >
                <div className="rb-ledger-time">
                  <span className="rb-ledger-date rb-mono-inline">
                    {formatDateVN(booking.starts_at)}
                  </span>
                  <strong className="rb-ledger-range rb-mono-inline">
                    {formatTimeRangeVN(booking.starts_at, booking.ends_at)}
                  </strong>
                </div>

                <div className="rb-ledger-details">
                  <div className="rb-ledger-title-line">
                    <h3>{booking.purpose}</h3>
                    <span
                      className={`rb-status-badge ${isCancelled ? "cancelled" : "active"}`}
                    >
                      {isCancelled ? "Đã hủy" : "Đang hoạt động"}
                    </span>
                  </div>
                  <p className="rb-ledger-meta">
                    <span>
                      {roomInfo ? roomInfo.name : `Phòng ${booking.room_id.toUpperCase()}`}
                    </span>
                    {roomInfo && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {roomInfo.location} · {roomInfo.capacity} chỗ
                        </span>
                      </>
                    )}
                    {isCancelled && booking.cancelled_at && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="rb-mono-inline">
                          Hủy lúc {formatDateTimeVN(booking.cancelled_at)}
                        </span>
                      </>
                    )}
                  </p>
                </div>

                <div className="rb-ledger-actions">
                  {!isCancelled && !isConfirming && (
                    <button
                      type="button"
                      className="rb-btn rb-btn-danger-outline"
                      onClick={() => {
                        setCancelError("");
                        setConfirmingId(booking.id);
                      }}
                    >
                      Hủy lịch
                    </button>
                  )}

                  {!isCancelled && isConfirming && (
                    <div className="rb-confirm-group">
                      <button
                        type="button"
                        className="rb-btn rb-btn-danger"
                        disabled={isCancelling}
                        onClick={() => handleConfirmCancel(booking.id)}
                      >
                        {isCancelling ? "Đang hủy…" : "Xác nhận hủy"}
                      </button>
                      <button
                        type="button"
                        className="rb-btn rb-btn-outline"
                        disabled={isCancelling}
                        onClick={() => setConfirmingId(null)}
                      >
                        Giữ lại
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
