import { useEffect, useRef, useState, type FormEvent } from "react";
import { supabase } from "../lib/supabase";
import {
  buildVNTimestamp,
  END_TIME_OPTIONS,
  getSuggestedTimesForDate,
  getTodayVN,
  mapSupabaseError,
  START_TIME_OPTIONS,
  timeToMinutes,
} from "../lib/time";
import type { BookingPrefill, Room } from "../types/booking";
import { Icon } from "./Icons";

interface BookingDialogProps {
  rooms: Room[];
  prefill: BookingPrefill | null;
  onClose: () => void;
  onCreated: (createdDate: string) => void;
}

interface ValidationErrors {
  time?: string;
  purpose?: string;
}

export function BookingDialog({
  rooms,
  prefill,
  onClose,
  onCreated,
}: BookingDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const firstInputRef = useRef<HTMLInputElement>(null);

  const initialDate = prefill?.date || getTodayVN();
  const initialSuggested = getSuggestedTimesForDate(initialDate);

  const [roomId, setRoomId] = useState(
    () => prefill?.roomId || rooms[0]?.id || "a",
  );
  const [date, setDate] = useState(() => initialDate);
  const [startTime, setStartTime] = useState(
    () => prefill?.startTime || initialSuggested.startTime,
  );
  const [endTime, setEndTime] = useState(
    () => prefill?.endTime || initialSuggested.endTime,
  );
  const [purpose, setPurpose] = useState("");
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [serverError, setServerError] = useState("");
  const [touchedSubmit, setTouchedSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }
    const raf = requestAnimationFrame(() => {
      firstInputRef.current?.focus();
    });

    return () => {
      cancelAnimationFrame(raf);
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  const validationErrors: ValidationErrors = {};
  const startMin = timeToMinutes(startTime);
  const endMin = timeToMinutes(endTime);
  const durationMinutes = endMin - startMin;

  if (endMin <= startMin) {
    validationErrors.time = "Giờ kết thúc phải sau giờ bắt đầu";
  } else if (durationMinutes > 240) {
    validationErrors.time = "Thời lượng tối đa 4 giờ cho mỗi lịch";
  } else if (date) {
    const startTs = Date.parse(buildVNTimestamp(date, startTime));
    if (!Number.isNaN(startTs) && startTs <= nowMs) {
      validationErrors.time = "Không thể đặt khung giờ đã qua";
    }
  }

  const trimmedPurpose = purpose.trim();
  if (
    touchedSubmit &&
    (trimmedPurpose.length < 3 || trimmedPurpose.length > 80)
  ) {
    validationErrors.purpose = "Mục đích phải có độ dài từ 3 đến 80 ký tự";
  }

  const isTimeInvalid = Boolean(validationErrors.time);
  const isPurposeOutOfRange =
    trimmedPurpose.length < 3 || trimmedPurpose.length > 80;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const currentNow = Date.now();
    setNowMs(currentNow);
    setTouchedSubmit(true);
    setServerError("");

    const startTs = date ? Date.parse(buildVNTimestamp(date, startTime)) : NaN;
    const isPastNow = !Number.isNaN(startTs) && startTs <= currentNow;

    if (isTimeInvalid || isPastNow || isPurposeOutOfRange || !date) {
      return;
    }

    setSubmitting(true);
    try {
      const startsAt = buildVNTimestamp(date, startTime);
      const endsAt = buildVNTimestamp(date, endTime);

      const { error } = await supabase.rpc("create_booking", {
        p_room_id: roomId,
        p_starts_at: startsAt,
        p_ends_at: endsAt,
        p_purpose: trimmedPurpose,
      });

      if (error) {
        // Keep dialog open and all entered values intact (AC-CONF-1/2)
        setServerError(mapSupabaseError(error));
        return;
      }

      onCreated(date);
    } catch {
      setServerError(
        "Không thể kết nối tới máy chủ. Vui lòng kiểm tra mạng và thử lại.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleCancelEvent(e: React.SyntheticEvent<HTMLDialogElement>) {
    e.preventDefault();
    if (!submitting) {
      onClose();
    }
  }

  function handleBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current && !submitting) {
      onClose();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="rb-dialog"
      aria-labelledby="booking-dialog-title"
      onCancel={handleCancelEvent}
      onClick={handleBackdropClick}
    >
      <div className="rb-dialog-inner">
        <div className="rb-dialog-head">
          <div>
            <span className="rb-dialog-kicker">Đặt lịch mới</span>
            <h2 id="booking-dialog-title">Đặt phòng học nhóm</h2>
          </div>
          <button
            type="button"
            className="rb-icon-btn"
            aria-label="Đóng hộp thoại đặt phòng"
            disabled={submitting}
            onClick={onClose}
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="rb-form" noValidate>
          <div className="rb-field">
            <span className="rb-field-label">Chọn phòng</span>
            <div
              className="rb-chip-row"
              role="radiogroup"
              aria-label="Chọn phòng học"
            >
              {rooms.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  role="radio"
                  aria-checked={roomId === r.id}
                  className={`rb-chip ${roomId === r.id ? "active" : ""}`}
                  disabled={submitting}
                  onClick={() => {
                    setRoomId(r.id);
                    setServerError("");
                  }}
                >
                  {r.name} · {r.capacity} chỗ
                </button>
              ))}
            </div>
          </div>

          <div className="rb-field">
            <label htmlFor="booking-date">Ngày đặt (Asia/Ho_Chi_Minh)</label>
            <input
              ref={firstInputRef}
              id="booking-date"
              type="date"
              value={date}
              min={getTodayVN()}
              disabled={submitting}
              onChange={(e) => {
                setDate(e.target.value);
                setNowMs(Date.now());
                setServerError("");
              }}
              required
            />
          </div>

          <div className="rb-time-row">
            <div className="rb-field">
              <label htmlFor="booking-start">Từ giờ</label>
              <select
                id="booking-start"
                className="rb-mono-input"
                value={startTime}
                disabled={submitting}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  setNowMs(Date.now());
                  setServerError("");
                }}
              >
                {START_TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="rb-field">
              <label htmlFor="booking-end">Đến giờ</label>
              <select
                id="booking-end"
                className="rb-mono-input"
                value={endTime}
                disabled={submitting}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  setNowMs(Date.now());
                  setServerError("");
                }}
              >
                {END_TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {validationErrors.time && (
            <p className="rb-inline-error" role="alert">
              <Icon name="alert" size={15} />
              <span>{validationErrors.time}</span>
            </p>
          )}

          <div className="rb-field">
            <div className="rb-label-row">
              <label htmlFor="booking-purpose">Mục đích sử dụng</label>
              <span className="rb-char-count rb-mono-inline">
                {trimmedPurpose.length}/80
              </span>
            </div>
            <input
              id="booking-purpose"
              type="text"
              placeholder="Ví dụ: Học nhóm React, Ôn thi giải tích..."
              value={purpose}
              disabled={submitting}
              onChange={(e) => {
                setPurpose(e.target.value);
                setServerError("");
              }}
              maxLength={90}
              required
            />
            <span className="rb-helper-text">
              Độ dài 3–80 ký tự. Chỉ bạn nhìn thấy mục đích này trên bảng lịch.
            </span>
            {validationErrors.purpose && (
              <p className="rb-inline-error" role="alert">
                <Icon name="alert" size={15} />
                <span>{validationErrors.purpose}</span>
              </p>
            )}
          </div>

          {serverError && (
            <div className="rb-form-error" role="alert">
              <Icon name="alert" size={16} />
              <span>{serverError}</span>
            </div>
          )}

          <div className="rb-dialog-actions">
            <button
              type="button"
              className="rb-btn rb-btn-outline"
              disabled={submitting}
              onClick={onClose}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="rb-btn rb-btn-navy"
              disabled={submitting || isTimeInvalid}
            >
              {submitting ? "Đang lưu…" : "Xác nhận"}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
