-- Ensure exclusion_violation maps to HTTP 409 (PT409) and revoke anon access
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

REVOKE ALL ON FUNCTION public.create_booking(text, timestamptz, timestamptz, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.cancel_booking(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_booking(text, timestamptz, timestamptz, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.cancel_booking(uuid) TO authenticated;

REVOKE ALL ON public.rooms FROM anon;
REVOKE ALL ON public.bookings FROM anon;
REVOKE ALL ON public.bookings_public FROM anon;
