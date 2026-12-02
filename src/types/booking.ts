export type View = "login" | "overview" | "schedule" | "my-bookings" | "learning";

export interface Room {
  id: string;
  name: string;
  capacity: number;
  location: string;
  sort_order: number;
}

export interface PublicBooking {
  id: string;
  room_id: string;
  starts_at: string;
  ends_at: string;
  status: "active";
  purpose: string;
  is_owner: boolean;
}

export interface MyBooking {
  id: string;
  room_id: string;
  owner_id: string;
  purpose: string;
  starts_at: string;
  ends_at: string;
  status: "active" | "cancelled";
  created_at: string;
  cancelled_at: string | null;
}

export interface BookingPrefill {
  roomId?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
}
