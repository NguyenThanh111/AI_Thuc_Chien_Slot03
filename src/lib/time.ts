import type { PublicBooking } from "../types/booking";

export const VN_TIMEZONE = "Asia/Ho_Chi_Minh";
export const VN_OFFSET = "+07:00";

/** 10 hourly columns: 08:00..17:00 (column 17 covers 17:00–18:00). */
export const SCHEDULE_HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17] as const;

export function generateTimeOptions(
  startMinutes: number,
  endMinutes: number,
  stepMinutes = 15,
): string[] {
  const options: string[] = [];
  for (let m = startMinutes; m <= endMinutes; m += stepMinutes) {
    const h = Math.floor(m / 60);
    const min = m % 60;
    options.push(`${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`);
  }
  return options;
}

/** 08:00 to 17:45 in 15-minute increments */
export const START_TIME_OPTIONS = generateTimeOptions(8 * 60, 17 * 60 + 45, 15);

/** 08:15 to 18:00 in 15-minute increments */
export const END_TIME_OPTIONS = generateTimeOptions(8 * 60 + 15, 18 * 60, 15);

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number): string {
  const clamped = Math.min(Math.max(totalMinutes, 8 * 60), 18 * 60);
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Current date in Asia/Ho_Chi_Minh as YYYY-MM-DD */
export function getTodayVN(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: VN_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === "year")?.value ?? "2026";
  const month = parts.find((p) => p.type === "month")?.value ?? "12";
  const day = parts.find((p) => p.type === "day")?.value ?? "02";
  return `${year}-${month}-${day}`;
}

/** Shift a YYYY-MM-DD date string by delta days safely */
export function addDaysVN(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

/** Build an ISO-8601 timestamp anchored to Asia/Ho_Chi_Minh (+07:00) */
export function buildVNTimestamp(dateStr: string, hhmm: string): string {
  return `${dateStr}T${hhmm}:00${VN_OFFSET}`;
}

/** Query bounds [dayStart, nextDayStart) for a Vietnam local calendar date */
export function getDayBoundsVN(dateStr: string): {
  startIso: string;
  endIso: string;
} {
  const nextDate = addDaysVN(dateStr, 1);
  return {
    startIso: `${dateStr}T00:00:00${VN_OFFSET}`,
    endIso: `${nextDate}T00:00:00${VN_OFFSET}`,
  };
}

/** Format YYYY-MM-DD into Vietnamese display label, e.g. "Thứ Năm, 03/12/2026" */
export function formatDateLabelVN(dateStr: string): string {
  const dt = new Date(`${dateStr}T12:00:00${VN_OFFSET}`);
  if (Number.isNaN(dt.getTime())) return dateStr;
  const weekday = new Intl.DateTimeFormat("vi-VN", {
    timeZone: VN_TIMEZONE,
    weekday: "long",
  }).format(dt);
  const [y, m, d] = dateStr.split("-");
  const capitalized = weekday.charAt(0).toUpperCase() + weekday.slice(1);
  return `${capitalized}, ${d}/${m}/${y}`;
}

/** Format an ISO timestamp into HH:mm in Asia/Ho_Chi_Minh */
export function formatTimeVN(isoStr: string): string {
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return "--:--";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: VN_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(dt);
}

/** Format an ISO timestamp into DD/MM/YYYY in Asia/Ho_Chi_Minh */
export function formatDateVN(isoStr: string): string {
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return "--/--/----";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: VN_TIMEZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(dt);
}

/** Format an ISO timestamp into DD/MM/YYYY · HH:mm in Asia/Ho_Chi_Minh */
export function formatDateTimeVN(isoStr: string): string {
  return `${formatDateVN(isoStr)} · ${formatTimeVN(isoStr)}`;
}

/** Format a booking time range as "09:30–10:30" */
export function formatTimeRangeVN(startsAt: string, endsAt: string): string {
  return `${formatTimeVN(startsAt)}–${formatTimeVN(endsAt)}`;
}

/**
 * Checks whether a booking [starts_at, ends_at) intersects the hourly slot
 * [hour:00, (hour+1):00) on `dateStr` in Asia/Ho_Chi_Minh.
 * Guarantees AC-SCH-4: 09:30–10:30 intersects both 09:00 and 10:00.
 */
export function bookingIntersectsHour(
  booking: Pick<PublicBooking, "starts_at" | "ends_at">,
  dateStr: string,
  hour: number,
): boolean {
  const hourStartMs = Date.parse(
    `${dateStr}T${String(hour).padStart(2, "0")}:00:00${VN_OFFSET}`,
  );
  const hourEndMs = Date.parse(
    `${dateStr}T${String(hour + 1).padStart(2, "0")}:00:00${VN_OFFSET}`,
  );
  const bStartMs = Date.parse(booking.starts_at);
  const bEndMs = Date.parse(booking.ends_at);
  return bStartMs < hourEndMs && bEndMs > hourStartMs;
}

/** Return the next sensible default start/end time on a given date in VN time */
export function getSuggestedTimesForDate(dateStr: string): {
  startTime: string;
  endTime: string;
} {
  const today = getTodayVN();
  if (dateStr !== today) {
    return { startTime: "09:00", endTime: "10:00" };
  }
  const nowParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: VN_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const h = Number(nowParts.find((p) => p.type === "hour")?.value ?? "9");
  const m = Number(nowParts.find((p) => p.type === "minute")?.value ?? "0");
  const nextQuarter = Math.ceil((h * 60 + m + 1) / 15) * 15;

  if (nextQuarter >= 17 * 60 + 45) {
    return { startTime: "09:00", endTime: "10:00" };
  }
  const startMin = Math.max(8 * 60, nextQuarter);
  const endMin = Math.min(18 * 60, startMin + 60);
  return {
    startTime: minutesToTime(startMin),
    endTime: minutesToTime(endMin),
  };
}

export function mapSupabaseError(error: {
  code?: string;
  message?: string;
  status?: number;
} | null): string {
  if (!error) return "Đã xảy ra lỗi không xác định.";

  const code = error.code ?? "";
  const msg = error.message ?? "";

  if (code === "PT409" || code === "23P01" || error.status === 409) {
    return msg || "Khung giờ này đã có người đặt";
  }
  if (code === "42501" || error.status === 403) {
    return msg || "Bạn không có quyền thực hiện thao tác này";
  }
  if (code === "PT401" || error.status === 401) {
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  }
  if (code === "PT404" || error.status === 404) {
    return msg || "Không tìm thấy lịch đặt phòng";
  }
  if (code === "P0001") {
    return msg || "Dữ liệu đặt phòng không hợp lệ";
  }
  if (msg.toLowerCase().includes("failed to fetch")) {
    return "Không thể kết nối tới máy chủ. Vui lòng kiểm tra mạng và thử lại.";
  }
  return msg || "Đã xảy ra lỗi khi xử lý yêu cầu.";
}
