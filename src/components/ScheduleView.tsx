import {
  addDaysVN,
  bookingIntersectsHour,
  formatDateLabelVN,
  formatTimeRangeVN,
  getTodayVN,
  minutesToTime,
  SCHEDULE_HOURS,
} from "../lib/time";
import type { BookingPrefill, PublicBooking, Room } from "../types/booking";
import { Icon } from "./Icons";

interface ScheduleViewProps {
  rooms: Room[];
  bookings: PublicBooking[];
  selectedDate: string;
  selectedRoom: string;
  loading: boolean;
  error: string;
  notice: string;
  onDismissNotice: () => void;
  onDateChange: (nextDate: string) => void;
  onRoomChange: (roomId: string) => void;
  onOpenBooking: (prefill?: BookingPrefill, triggerEl?: HTMLElement | null) => void;
  onRefresh: () => void;
}

export function ScheduleView({
  rooms,
  bookings,
  selectedDate,
  selectedRoom,
  loading,
  error,
  notice,
  onDismissNotice,
  onDateChange,
  onRoomChange,
  onOpenBooking,
  onRefresh,
}: ScheduleViewProps) {
  const visibleRooms = rooms.filter(
    (item) => selectedRoom === "all" || item.id === selectedRoom,
  );
  const todayVN = getTodayVN();

  return (
    <div className="rb-subpage-wrap">
      <div className="rb-subpage-head">
        <div className="rb-subpage-head-main">
          <div className="rb-eyebrow">
            <span className="rb-eyebrow-line" />
            <span>Bảng lịch trực tiếp · Asia/Ho_Chi_Minh</span>
          </div>
          <h1>Lịch phòng học</h1>
          <p>
            Dữ liệu trực tiếp từ Postgres qua view <code>bookings_public</code>.
            Mục đích đặt phòng của sinh viên khác được ẩn tự động thành{" "}
            <strong>Bận</strong>.
          </p>
        </div>

        <div className="rb-subpage-head-cta">
          <button
            type="button"
            className="rb-btn rb-btn-navy"
            onClick={(e) =>
              onOpenBooking(
                {
                  roomId: selectedRoom === "all" ? rooms[0]?.id ?? "a" : selectedRoom,
                  date: selectedDate,
                },
                e.currentTarget,
              )
            }
          >
            <Icon name="plus" size={16} />
            <span>Đặt phòng</span>
          </button>
        </div>
      </div>

      <div className="rb-toolbar">
        <div
          className="rb-filter-group"
          role="group"
          aria-label="Lọc theo phòng học"
        >
          <button
            type="button"
            className={`rb-chip ${selectedRoom === "all" ? "active" : ""}`}
            onClick={() => onRoomChange("all")}
          >
            Tất cả phòng
          </button>
          {rooms.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`rb-chip ${selectedRoom === item.id ? "active" : ""}`}
              onClick={() => onRoomChange(item.id)}
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="rb-date-controls">
          <button
            type="button"
            className="rb-icon-btn"
            aria-label="Ngày trước"
            onClick={() => onDateChange(addDaysVN(selectedDate, -1))}
          >
            <Icon name="chevron-left" size={18} />
          </button>

          <label className="rb-date-picker-label">
            <span className="sr-only">Chọn ngày xem lịch</span>
            <input
              type="date"
              className="rb-date-input"
              value={selectedDate}
              onChange={(e) => {
                if (e.target.value) onDateChange(e.target.value);
              }}
            />
          </label>

          <button
            type="button"
            className="rb-icon-btn"
            aria-label="Ngày tiếp theo"
            onClick={() => onDateChange(addDaysVN(selectedDate, 1))}
          >
            <Icon name="chevron-right" size={18} />
          </button>

          {selectedDate !== todayVN && (
            <button
              type="button"
              className="rb-chip"
              onClick={() => onDateChange(todayVN)}
            >
              Hôm nay
            </button>
          )}
        </div>
      </div>

      <div className="rb-schedule-meta">
        <span className="rb-schedule-date-text">
          <span className="rb-live-dot" aria-hidden="true" />
          <strong>{formatDateLabelVN(selectedDate)}</strong>
          <span className="rb-mono-inline">· 08:00–18:00</span>
        </span>
        <div className="rb-legend" aria-label="Chú thích trạng thái ô lịch">
          <span className="rb-legend-item">
            <i className="rb-legend-swatch own" />
            Lịch của bạn
          </span>
          <span className="rb-legend-item">
            <i className="rb-legend-swatch busy" />
            Bận (người khác)
          </span>
        </div>
      </div>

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

      {error && (
        <div className="rb-notice rb-notice-error" role="alert">
          <span className="rb-notice-inner">
            <Icon name="alert" size={16} />
            <span>{error}</span>
          </span>
          <button
            type="button"
            className="rb-btn rb-btn-outline rb-btn-sm"
            onClick={onRefresh}
          >
            Thử lại
          </button>
        </div>
      )}

      <div className="rb-table-card">
        <table className="rb-table">
          <caption>
            Lịch hoạt động ngày {formatDateLabelVN(selectedDate)} — 10 khung giờ
            từ 08:00 đến 18:00 (cột 17:00 tương ứng 17:00–18:00). Nhấn vào ô
            trống để mở hộp thoại đặt nhanh.
          </caption>
          <thead>
            <tr>
              <th scope="col" className="rb-sticky-col">
                Phòng / giờ
              </th>
              {SCHEDULE_HOURS.map((hour) => (
                <th scope="col" key={hour} className="rb-mono-th">
                  {String(hour).padStart(2, "0")}:00
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? [0, 1, 2].map((rowIdx) => (
                  <tr key={rowIdx} aria-hidden="true">
                    <th scope="row" className="rb-sticky-col">
                      <div className="rb-skeleton rb-skeleton-title" />
                      <div className="rb-skeleton rb-skeleton-sub" />
                    </th>
                    {SCHEDULE_HOURS.map((hour) => (
                      <td key={hour}>
                        <div className="rb-skeleton rb-skeleton-cell" />
                      </td>
                    ))}
                  </tr>
                ))
              : visibleRooms.map((item) => (
                  <tr key={item.id}>
                    <th scope="row" className="rb-sticky-col">
                      <strong>{item.name}</strong>
                      <small className="rb-mono-inline">
                        {String(item.capacity).padStart(2, "0")} chỗ ·{" "}
                        {item.location}
                      </small>
                    </th>
                    {SCHEDULE_HOURS.map((hour) => {
                      const cellBookings = bookings.filter(
                        (b) =>
                          b.room_id === item.id &&
                          bookingIntersectsHour(b, selectedDate, hour),
                      );

                      return (
                        <td key={hour} className="rb-schedule-cell">
                          {cellBookings.length > 0 ? (
                            <div className="rb-slot-stack">
                              {cellBookings.map((booking) => (
                                <div
                                  key={booking.id}
                                  className={`rb-slot ${booking.is_owner ? "own" : "busy"}`}
                                  data-booking-id={booking.id}
                                >
                                  <strong>{booking.purpose}</strong>
                                  <small className="rb-mono-inline">
                                    {formatTimeRangeVN(
                                      booking.starts_at,
                                      booking.ends_at,
                                    )}
                                  </small>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="rb-empty-slot-btn"
                              aria-label={`Đặt ${item.name} lúc ${String(hour).padStart(2, "0")}:00`}
                              onClick={(e) =>
                                onOpenBooking(
                                  {
                                    roomId: item.id,
                                    date: selectedDate,
                                    startTime: minutesToTime(hour * 60),
                                    endTime: minutesToTime((hour + 1) * 60),
                                  },
                                  e.currentTarget,
                                )
                              }
                            >
                              <span aria-hidden="true">+</span>
                            </button>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      <div className="rb-panel-grid">
        <article className="rb-panel">
          <h3>Quy tắc giờ hoạt động</h3>
          <p>
            Mở cửa từ <span className="rb-mono-inline">08:00</span> đến{" "}
            <span className="rb-mono-inline">18:00</span> theo bước{" "}
            <span className="rb-mono-inline">15 phút</span>, tối đa{" "}
            <span className="rb-mono-inline">4 giờ</span> mỗi lượt. Hai lịch
            liền kề nhau (ví dụ{" "}
            <span className="rb-mono-inline">09:00–10:00</span> và{" "}
            <span className="rb-mono-inline">10:00–11:00</span>) được phép.
          </p>
        </article>
        <article className="rb-panel">
          <h3>Bảo vệ chống trùng &amp; quyền riêng tư</h3>
          <p>
            Ràng buộc <code>EXCLUDE USING gist</code> trên Postgres ngăn hai
            lịch hoạt động giao nhau trong cùng phòng kể cả khi gửi đồng thời.
            Sinh viên khác chỉ thấy trạng thái <strong>Bận</strong>.
          </p>
        </article>
      </div>
    </div>
  );
}
