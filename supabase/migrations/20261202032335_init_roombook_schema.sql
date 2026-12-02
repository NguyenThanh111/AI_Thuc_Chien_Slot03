-- RoomBook — Initial Schema, Constraints, View, RLS & RPCs
-- Spec: docs/spec-v1.md (Mục 4 & Mục 5: ADR-02, ADR-03, ADR-05)

CREATE EXTENSION IF NOT EXISTS btree_gist;

-- 1. Rooms table
CREATE TABLE IF NOT EXISTS public.rooms (
  id text PRIMARY KEY,
  name text NOT NULL,
  capacity integer NOT NULL CHECK (capacity > 0),
  location text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0
);

INSERT INTO public.rooms (id, name, capacity, location, sort_order)
VALUES
  ('a', 'Phòng A', 6, 'Tầng 2', 1),
  ('b', 'Phòng B', 10, 'Tầng 2', 2),
  ('c', 'Phòng C', 4, 'Tầng 3', 3)
ON CONFLICT (id) DO UPDATE
SET
  name = EXCLUDED.name,
  capacity = EXCLUDED.capacity,
  location = EXCLUDED.location,
  sort_order = EXCLUDED.sort_order;

-- 2. Bookings table
CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id text NOT NULL REFERENCES public.rooms(id) ON DELETE RESTRICT,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  purpose text NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  cancelled_at timestamptz NULL,

  CONSTRAINT bookings_time_order CHECK (ends_at > starts_at),
  CONSTRAINT bookings_max_duration CHECK (ends_at - starts_at <= interval '4 hours'),
  CONSTRAINT bookings_purpose_len CHECK (char_length(btrim(purpose)) BETWEEN 3 AND 80),
  CONSTRAINT bookings_status_valid CHECK (status IN ('active', 'cancelled')),
  CONSTRAINT bookings_cancelled_at_consistency CHECK (
    (status = 'active' AND cancelled_at IS NULL)
    OR (status = 'cancelled' AND cancelled_at IS NOT NULL)
  ),
  CONSTRAINT bookings_same_local_day CHECK (
    (starts_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = (ends_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
  ),
  CONSTRAINT bookings_open_hours CHECK (
    (starts_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::time >= time '08:00:00'
    AND (starts_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::time < time '18:00:00'
    AND (ends_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::time > time '08:00:00'
    AND (ends_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::time <= time '18:00:00'
  ),
  CONSTRAINT bookings_quarter_hour_step CHECK (
    extract(second FROM (starts_at AT TIME ZONE 'Asia/Ho_Chi_Minh')) = 0
    AND extract(second FROM (ends_at AT TIME ZONE 'Asia/Ho_Chi_Minh')) = 0
    AND (extract(minute FROM (starts_at AT TIME ZONE 'Asia/Ho_Chi_Minh'))::int % 15) = 0
    AND (extract(minute FROM (ends_at AT TIME ZONE 'Asia/Ho_Chi_Minh'))::int % 15) = 0
  ),
  CONSTRAINT bookings_no_overlap EXCLUDE USING gist (
    room_id WITH =,
    tstzrange(starts_at, ends_at, '[)') WITH &&
  ) WHERE (status = 'active')
);

CREATE INDEX IF NOT EXISTS bookings_owner_starts_idx ON public.bookings (owner_id, starts_at);
CREATE INDEX IF NOT EXISTS bookings_active_starts_idx ON public.bookings (starts_at) WHERE status = 'active';

-- 3. Public schedule view (masks other users' purpose as "Bận" — AC-PRIV-1 / ADR-05)
CREATE OR REPLACE VIEW public.bookings_public AS
SELECT
  id,
  room_id,
  starts_at,
  ends_at,
  status,
  CASE
    WHEN owner_id = auth.uid() THEN purpose
    ELSE 'Bận'::text
  END AS purpose,
  (owner_id = auth.uid()) AS is_owner
FROM public.bookings
WHERE status = 'active';

-- 4. Row Level Security
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS rooms_select_authenticated ON public.rooms;
CREATE POLICY rooms_select_authenticated
  ON public.rooms
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS bookings_select_own ON public.bookings;
CREATE POLICY bookings_select_own
  ON public.bookings
  FOR SELECT
  TO authenticated
  USING (owner_id = auth.uid());

-- 5. RPC: create_booking (owner_id always derived from auth.uid())
CREATE OR REPLACE FUNCTION public.create_booking(
  p_room_id text,
  p_starts_at timestamptz,
  p_ends_at timestamptz,
  p_purpose text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid uuid;
  v_local_start timestamp;
  v_local_end timestamp;
  v_purpose text;
  v_id uuid;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Bạn cần đăng nhập để đặt phòng' USING ERRCODE = 'PT401';
  END IF;

  IF p_room_id IS NULL OR NOT EXISTS (SELECT 1 FROM public.rooms WHERE id = p_room_id) THEN
    RAISE EXCEPTION 'Phòng không tồn tại' USING ERRCODE = 'P0001';
  END IF;

  IF p_starts_at IS NULL OR p_ends_at IS NULL OR p_ends_at <= p_starts_at THEN
    RAISE EXCEPTION 'Giờ kết thúc phải sau giờ bắt đầu' USING ERRCODE = 'P0001';
  END IF;

  IF p_starts_at <= now() THEN
    RAISE EXCEPTION 'Không thể đặt khung giờ đã qua' USING ERRCODE = 'P0001';
  END IF;

  IF p_ends_at - p_starts_at > interval '4 hours' THEN
    RAISE EXCEPTION 'Thời lượng tối đa 4 giờ cho mỗi lịch' USING ERRCODE = 'P0001';
  END IF;

  v_local_start := p_starts_at AT TIME ZONE 'Asia/Ho_Chi_Minh';
  v_local_end := p_ends_at AT TIME ZONE 'Asia/Ho_Chi_Minh';

  IF v_local_start::date <> v_local_end::date
     OR v_local_start::time < time '08:00:00'
     OR v_local_start::time >= time '18:00:00'
     OR v_local_end::time <= time '08:00:00'
     OR v_local_end::time > time '18:00:00' THEN
    RAISE EXCEPTION 'Thời gian đặt ngoài giờ mở cửa (08:00–18:00)' USING ERRCODE = 'P0001';
  END IF;

  IF extract(second FROM v_local_start) <> 0
     OR extract(second FROM v_local_end) <> 0
     OR (extract(minute FROM v_local_start)::int % 15) <> 0
     OR (extract(minute FROM v_local_end)::int % 15) <> 0 THEN
    RAISE EXCEPTION 'Thời gian không hợp lệ: giờ phải theo bước 15 phút' USING ERRCODE = 'P0001';
  END IF;

  v_purpose := btrim(coalesce(p_purpose, ''));
  IF char_length(v_purpose) < 3 OR char_length(v_purpose) > 80 THEN
    RAISE EXCEPTION 'Mục đích phải có độ dài từ 3 đến 80 ký tự' USING ERRCODE = 'P0001';
  END IF;

  BEGIN
    INSERT INTO public.bookings (room_id, owner_id, purpose, starts_at, ends_at, status)
    VALUES (p_room_id, v_uid, v_purpose, p_starts_at, p_ends_at, 'active')
    RETURNING id INTO v_id;
  EXCEPTION
    WHEN exclusion_violation THEN
      RAISE EXCEPTION 'Khung giờ này đã có người đặt' USING ERRCODE = 'PT409';
  END;

  PERFORM set_config('response.status', '201', true);
  RETURN jsonb_build_object('id', v_id);
END;
$$;

-- 6. RPC: cancel_booking (soft cancel, owner-only — AC-CANCEL-1..5)
CREATE OR REPLACE FUNCTION public.cancel_booking(p_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid uuid;
  v_booking record;
  v_cancelled_at timestamptz;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Bạn cần đăng nhập để hủy lịch' USING ERRCODE = 'PT401';
  END IF;

  SELECT id, owner_id, status
  INTO v_booking
  FROM public.bookings
  WHERE id = p_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Không tìm thấy lịch đặt phòng' USING ERRCODE = 'PT404';
  END IF;

  IF v_booking.owner_id <> v_uid THEN
    RAISE EXCEPTION 'Bạn không có quyền hủy lịch của người khác' USING ERRCODE = '42501';
  END IF;

  IF v_booking.status = 'cancelled' THEN
    RAISE EXCEPTION 'Lịch này đã được hủy trước đó' USING ERRCODE = 'PT409';
  END IF;

  v_cancelled_at := now();
  UPDATE public.bookings
  SET status = 'cancelled', cancelled_at = v_cancelled_at
  WHERE id = p_id;

  RETURN jsonb_build_object(
    'id', p_id,
    'status', 'cancelled',
    'cancelled_at', v_cancelled_at
  );
END;
$$;
