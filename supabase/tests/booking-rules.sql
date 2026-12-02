-- RoomBook — SQL Rule Verification Suite (T-SQL-01..08, T-SQL-10, T-SQL-11)
-- Spec: docs/spec-v1.md §6 Planned tests
-- Runs inside a single transaction and rolls back cleanly so zero test data persists.
-- Note: T-SQL-09 (concurrent race condition) requires 2 parallel connections — run via scripts/verify-supabase.mjs.

BEGIN;

DO $$
DECLARE
  v_user1 uuid;
  v_user2 uuid;
  v_day text := to_char(((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date + 14), 'YYYY-MM-DD');
  v_b1 jsonb;
  v_b2 jsonb;
  v_b3 jsonb;
  v_b4 jsonb;
  v_cancel jsonb;
  v_cnt_before int;
  v_cnt_after int;
  v_err_state text;
  v_err_msg text;
  v_public_purpose text;
BEGIN
  -- Fetch 2 existing users from auth.users
  SELECT id INTO v_user1 FROM auth.users ORDER BY created_at ASC LIMIT 1;
  SELECT id INTO v_user2 FROM auth.users ORDER BY created_at ASC OFFSET 1 LIMIT 1;

  IF v_user1 IS NULL OR v_user2 IS NULL THEN
    RAISE EXCEPTION 'Cần ít nhất 2 tài khoản trong auth.users để chạy bộ test T-SQL';
  END IF;

  -- Switch to authenticated role as user1
  EXECUTE 'SET LOCAL ROLE authenticated';
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_user1::text, 'role', 'authenticated')::text, true);

  -- ============================================================
  -- T-SQL-01: Valid booking + validation rejections (AC-BOOK-1..7)
  -- ============================================================
  v_b1 := public.create_booking(
    'a',
    (v_day || ' 09:00:00+07')::timestamptz,
    (v_day || ' 10:00:00+07')::timestamptz,
    'Ôn thi giải tích'
  );
  IF v_b1->>'id' IS NULL THEN
    RAISE EXCEPTION 'T-SQL-01 FAIL: create_booking did not return id';
  END IF;

  SELECT count(*) INTO v_cnt_before FROM public.bookings;

  -- AC-BOOK-2: end <= start
  BEGIN
    PERFORM public.create_booking('a', (v_day || ' 11:00:00+07')::timestamptz, (v_day || ' 11:00:00+07')::timestamptz, 'Test equal');
    RAISE EXCEPTION 'AC-BOOK-2 FAIL: expected exception';
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_err_state = RETURNED_SQLSTATE, v_err_msg = MESSAGE_TEXT;
    IF v_err_state <> 'P0001' THEN
      RAISE EXCEPTION 'AC-BOOK-2 FAIL: expected P0001, got % (%)', v_err_state, v_err_msg;
    END IF;
  END;

  -- AC-BOOK-3: 15-minute step violation (09:07)
  BEGIN
    PERFORM public.create_booking('b', (v_day || ' 09:07:00+07')::timestamptz, (v_day || ' 10:00:00+07')::timestamptz, 'Test 09:07');
    RAISE EXCEPTION 'AC-BOOK-3 FAIL: expected exception';
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_err_state = RETURNED_SQLSTATE, v_err_msg = MESSAGE_TEXT;
    IF v_err_state <> 'P0001' OR v_err_msg NOT ILIKE '%15 phút%' THEN
      RAISE EXCEPTION 'AC-BOOK-3 FAIL: got % (%)', v_err_state, v_err_msg;
    END IF;
  END;

  -- AC-BOOK-4: outside 08:00-18:00 (07:00 and 18:15)
  BEGIN
    PERFORM public.create_booking('b', (v_day || ' 07:00:00+07')::timestamptz, (v_day || ' 08:00:00+07')::timestamptz, 'Early bird');
    RAISE EXCEPTION 'AC-BOOK-4a FAIL: expected exception';
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_err_state = RETURNED_SQLSTATE, v_err_msg = MESSAGE_TEXT;
    IF v_err_state <> 'P0001' OR v_err_msg NOT ILIKE '%ngoài giờ mở cửa%' THEN
      RAISE EXCEPTION 'AC-BOOK-4a FAIL: got % (%)', v_err_state, v_err_msg;
    END IF;
  END;

  BEGIN
    PERFORM public.create_booking('b', (v_day || ' 17:00:00+07')::timestamptz, (v_day || ' 18:15:00+07')::timestamptz, 'Late night');
    RAISE EXCEPTION 'AC-BOOK-4b FAIL: expected exception';
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_err_state = RETURNED_SQLSTATE, v_err_msg = MESSAGE_TEXT;
    IF v_err_state <> 'P0001' OR v_err_msg NOT ILIKE '%ngoài giờ mở cửa%' THEN
      RAISE EXCEPTION 'AC-BOOK-4b FAIL: got % (%)', v_err_state, v_err_msg;
    END IF;
  END;

  -- AC-BOOK-5: past time
  BEGIN
    PERFORM public.create_booking('b', '2020-01-10 09:00:00+07'::timestamptz, '2020-01-10 10:00:00+07'::timestamptz, 'Past booking');
    RAISE EXCEPTION 'AC-BOOK-5 FAIL: expected exception';
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_err_state = RETURNED_SQLSTATE, v_err_msg = MESSAGE_TEXT;
    IF v_err_state <> 'P0001' THEN
      RAISE EXCEPTION 'AC-BOOK-5 FAIL: got % (%)', v_err_state, v_err_msg;
    END IF;
  END;

  -- AC-BOOK-6: > 4 hours (5 hours)
  BEGIN
    PERFORM public.create_booking('b', (v_day || ' 08:00:00+07')::timestamptz, (v_day || ' 13:00:00+07')::timestamptz, 'Five hour marathon');
    RAISE EXCEPTION 'AC-BOOK-6 FAIL: expected exception';
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_err_state = RETURNED_SQLSTATE, v_err_msg = MESSAGE_TEXT;
    IF v_err_state <> 'P0001' OR v_err_msg NOT ILIKE '%4 giờ%' THEN
      RAISE EXCEPTION 'AC-BOOK-6 FAIL: got % (%)', v_err_state, v_err_msg;
    END IF;
  END;

  -- AC-BOOK-7: purpose < 3 chars or > 80 chars
  BEGIN
    PERFORM public.create_booking('b', (v_day || ' 09:00:00+07')::timestamptz, (v_day || ' 10:00:00+07')::timestamptz, ' A ');
    RAISE EXCEPTION 'AC-BOOK-7 FAIL: expected exception';
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_err_state = RETURNED_SQLSTATE;
    IF v_err_state <> 'P0001' THEN
      RAISE EXCEPTION 'AC-BOOK-7 FAIL: got %', v_err_state;
    END IF;
  END;

  SELECT count(*) INTO v_cnt_after FROM public.bookings;
  IF v_cnt_after <> v_cnt_before THEN
    RAISE EXCEPTION 'T-SQL-01 FAIL: row count changed on rejected inserts (% -> %)', v_cnt_before, v_cnt_after;
  END IF;

  -- ============================================================
  -- T-SQL-02..05: Overlap & adjacent & cross-room & rebook rules (AC-CONF-1..5)
  -- ============================================================
  -- AC-CONF-1: partial overlap 09:30-10:30 on room A
  BEGIN
    PERFORM public.create_booking('a', (v_day || ' 09:30:00+07')::timestamptz, (v_day || ' 10:30:00+07')::timestamptz, 'Overlap partial');
    RAISE EXCEPTION 'AC-CONF-1 FAIL: expected PT409';
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_err_state = RETURNED_SQLSTATE;
    IF v_err_state <> 'PT409' THEN
      RAISE EXCEPTION 'AC-CONF-1 FAIL: expected PT409, got %', v_err_state;
    END IF;
  END;

  -- AC-CONF-2: enclosing overlap 08:30-10:30 on room A
  BEGIN
    PERFORM public.create_booking('a', (v_day || ' 08:30:00+07')::timestamptz, (v_day || ' 10:30:00+07')::timestamptz, 'Overlap enclosing');
    RAISE EXCEPTION 'AC-CONF-2 FAIL: expected PT409';
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_err_state = RETURNED_SQLSTATE;
    IF v_err_state <> 'PT409' THEN
      RAISE EXCEPTION 'AC-CONF-2 FAIL: expected PT409, got %', v_err_state;
    END IF;
  END;

  -- AC-CONF-3: adjacent 10:00-11:00 on room A -> ALLOWED
  v_b2 := public.create_booking('a', (v_day || ' 10:00:00+07')::timestamptz, (v_day || ' 11:00:00+07')::timestamptz, 'Adjacent slot');
  IF v_b2->>'id' IS NULL THEN
    RAISE EXCEPTION 'AC-CONF-3 FAIL: adjacent slot rejected';
  END IF;

  -- AC-CONF-4: same time 09:00-10:00 on room B -> ALLOWED
  v_b3 := public.create_booking('b', (v_day || ' 09:00:00+07')::timestamptz, (v_day || ' 10:00:00+07')::timestamptz, 'Room B same time');
  IF v_b3->>'id' IS NULL THEN
    RAISE EXCEPTION 'AC-CONF-4 FAIL: cross-room slot rejected';
  END IF;

  -- ============================================================
  -- T-SQL-10: Privacy masking via bookings_public (AC-PRIV-1)
  -- ============================================================
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_user2::text, 'role', 'authenticated')::text, true);

  SELECT purpose INTO v_public_purpose
  FROM public.bookings_public
  WHERE id = (v_b1->>'id')::uuid;

  IF v_public_purpose <> 'Bận' THEN
    RAISE EXCEPTION 'AC-PRIV-1 FAIL: expected Bận for user2, got %', v_public_purpose;
  END IF;

  -- ============================================================
  -- T-SQL-06..08: Cancel ownership, double cancel, 404 (AC-CANCEL-1..5)
  -- ============================================================
  -- AC-CANCEL-2: user2 tries to cancel user1's booking -> 42501 (HTTP 403)
  BEGIN
    PERFORM public.cancel_booking((v_b1->>'id')::uuid);
    RAISE EXCEPTION 'AC-CANCEL-2 FAIL: expected 42501';
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_err_state = RETURNED_SQLSTATE;
    IF v_err_state <> '42501' THEN
      RAISE EXCEPTION 'AC-CANCEL-2 FAIL: expected 42501, got %', v_err_state;
    END IF;
  END;

  -- AC-CANCEL-5: non-existent id -> PT404 (HTTP 404)
  BEGIN
    PERFORM public.cancel_booking('00000000-0000-0000-0000-000000000000'::uuid);
    RAISE EXCEPTION 'AC-CANCEL-5 FAIL: expected PT404';
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_err_state = RETURNED_SQLSTATE;
    IF v_err_state <> 'PT404' THEN
      RAISE EXCEPTION 'AC-CANCEL-5 FAIL: expected PT404, got %', v_err_state;
    END IF;
  END;

  -- Switch back to user1
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_user1::text, 'role', 'authenticated')::text, true);

  -- AC-CANCEL-1: owner cancels active booking -> success
  v_cancel := public.cancel_booking((v_b1->>'id')::uuid);
  IF v_cancel->>'status' <> 'cancelled' OR v_cancel->>'cancelled_at' IS NULL THEN
    RAISE EXCEPTION 'AC-CANCEL-1 FAIL: unexpected cancel response %', v_cancel;
  END IF;

  -- AC-CANCEL-3: cancelling an already cancelled booking -> PT409 (HTTP 409)
  BEGIN
    PERFORM public.cancel_booking((v_b1->>'id')::uuid);
    RAISE EXCEPTION 'AC-CANCEL-3 FAIL: expected PT409';
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_err_state = RETURNED_SQLSTATE;
    IF v_err_state <> 'PT409' THEN
      RAISE EXCEPTION 'AC-CANCEL-3 FAIL: expected PT409, got %', v_err_state;
    END IF;
  END;

  -- AC-CONF-5: rebooking a cancelled slot on room A 09:00-10:00 -> ALLOWED
  v_b4 := public.create_booking('a', (v_day || ' 09:00:00+07')::timestamptz, (v_day || ' 10:00:00+07')::timestamptz, 'Rebooked slot');
  IF v_b4->>'id' IS NULL THEN
    RAISE EXCEPTION 'AC-CONF-5 FAIL: rebooking cancelled slot failed';
  END IF;

  -- ============================================================
  -- T-SQL-11: Direct INSERT on bookings blocked (AC-BOOK-8)
  -- ============================================================
  BEGIN
    INSERT INTO public.bookings (room_id, owner_id, purpose, starts_at, ends_at, status)
    VALUES ('c', v_user2, 'Spoofed owner', (v_day || ' 12:00:00+07')::timestamptz, (v_day || ' 13:00:00+07')::timestamptz, 'active');
    RAISE EXCEPTION 'AC-BOOK-8 FAIL: direct INSERT succeeded';
  EXCEPTION WHEN insufficient_privilege THEN
    -- Expected 42501 permission denied
    NULL;
  END;

  RAISE NOTICE 'ALL SQL TESTS PASSED: T-SQL-01..08, T-SQL-10, T-SQL-11';
END;
$$;

ROLLBACK;
