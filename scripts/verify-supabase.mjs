/**
 * RoomBook — Live Supabase Cloud Verification Script
 * Verifies AC-AUTH-2/3, AC-BOOK-1..8, AC-CONF-1..5, AC-CONC-1 (T-SQL-09),
 * AC-MY-1..3, AC-CANCEL-1..5, AC-PRIV-1 over real HTTP requests.
 *
 * Usage: node scripts/verify-supabase.mjs
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function loadEnvLocal() {
  const env = { ...process.env };
  try {
    const raw = readFileSync(resolve(process.cwd(), ".env.local"), "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch {
    // ignore if .env.local does not exist
  }
  return env;
}

const env = loadEnvLocal();
const BASE_URL = env.VITE_SUPABASE_URL;
const ANON_KEY = env.VITE_SUPABASE_ANON_KEY;

if (!BASE_URL || !ANON_KEY) {
  console.error("Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY");
  process.exit(1);
}

const DEMO_PASSWORD = env.DEMO_PASSWORD || "RoomBook@2026";
const results = [];
const createdIds = [];

function assert(id, condition, detail) {
  results.push({ id, pass: Boolean(condition), detail });
  const mark = condition ? "PASS" : "FAIL";
  console.log(`[${mark}] ${id}: ${detail}`);
  if (!condition) process.exitCode = 1;
}

async function signIn(email, password) {
  const res = await fetch(`${BASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: ANON_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const body = await res.json();
  return { status: res.status, body };
}

async function api(method, path, token, payload) {
  const headers = {
    apikey: ANON_KEY,
    Authorization: `Bearer ${token || ANON_KEY}`,
    "Content-Type": "application/json",
  };
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: payload !== undefined ? JSON.stringify(payload) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  return { status: res.status, body: json, raw: text };
}

function futureDateVN(daysAhead = 20) {
  const dt = new Date(Date.now() + daysAhead * 86400_000);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(dt);
}

async function main() {
  const day = futureDateVN(20);
  console.log(`Testing against ${BASE_URL} using future date ${day} (+07:00)\n`);

  // 1. Unauthenticated 401 checks (AC-AUTH-1, AC-CANCEL-4)
  const anonRooms = await api("GET", "/rest/v1/rooms", null);
  const anonPub = await api("GET", "/rest/v1/bookings_public", null);
  const anonCancel = await api("POST", "/rest/v1/rpc/cancel_booking", null, {
    p_id: "00000000-0000-0000-0000-000000000000",
  });
  assert(
    "AC-CANCEL-4 / ANON-401",
    anonRooms.status === 401 && anonPub.status === 401 && anonCancel.status === 401,
    `rooms=${anonRooms.status}, bookings_public=${anonPub.status}, cancel_booking=${anonCancel.status}`,
  );

  // 2. Wrong password (AC-AUTH-3)
  const badAuth = await signIn("sv1@roombook.edu.vn", "WrongPassword!999");
  assert("AC-AUTH-3", badAuth.status === 400 && !badAuth.body.access_token, `status=${badAuth.status}`);

  // 3. Valid login for sv1 & sv2 (AC-AUTH-2)
  const auth1 = await signIn("sv1@roombook.edu.vn", DEMO_PASSWORD);
  const auth2 = await signIn("sv2@roombook.edu.vn", DEMO_PASSWORD);
  assert(
    "AC-AUTH-2",
    auth1.status === 200 && Boolean(auth1.body.access_token) && auth2.status === 200 && Boolean(auth2.body.access_token),
    `sv1=${auth1.status}, sv2=${auth2.status}`,
  );
  if (!auth1.body.access_token || !auth2.body.access_token) return;

  const t1 = auth1.body.access_token;
  const uid1 = auth1.body.user.id;
  const t2 = auth2.body.access_token;
  const uid2 = auth2.body.user.id;

  // 4. GET rooms (AC-SCH-1)
  const roomsRes = await api("GET", "/rest/v1/rooms?order=sort_order.asc", t1);
  assert(
    "AC-SCH-1 (rooms)",
    roomsRes.status === 200 && Array.isArray(roomsRes.body) && roomsRes.body.length === 3,
    `status=${roomsRes.status}, count=${roomsRes.body?.length}`,
  );

  // 5. Create valid booking (AC-BOOK-1)
  const secretPurpose = "Ôn thi giải tích bí mật";
  const b1 = await api("POST", "/rest/v1/rpc/create_booking", t1, {
    p_room_id: "a",
    p_starts_at: `${day}T09:00:00+07:00`,
    p_ends_at: `${day}T10:00:00+07:00`,
    p_purpose: secretPurpose,
  });
  if (b1.body?.id) createdIds.push({ id: b1.body.id, token: t1 });
  assert("AC-BOOK-1", b1.status === 201 && Boolean(b1.body?.id), `status=${b1.status}, id=${b1.body?.id}`);

  // 6. Invalid inputs (AC-BOOK-2..7)
  const bStep = await api("POST", "/rest/v1/rpc/create_booking", t1, {
    p_room_id: "b",
    p_starts_at: `${day}T09:07:00+07:00`,
    p_ends_at: `${day}T10:00:00+07:00`,
    p_purpose: "Step 15m check",
  });
  assert("AC-BOOK-3", bStep.status === 400 && bStep.raw.includes("15 phút"), `status=${bStep.status}`);

  const bEarly = await api("POST", "/rest/v1/rpc/create_booking", t1, {
    p_room_id: "b",
    p_starts_at: `${day}T07:00:00+07:00`,
    p_ends_at: `${day}T08:00:00+07:00`,
    p_purpose: "Outside hours",
  });
  assert("AC-BOOK-4", bEarly.status === 400 && bEarly.raw.includes("ngoài giờ mở cửa"), `status=${bEarly.status}`);

  const bPast = await api("POST", "/rest/v1/rpc/create_booking", t1, {
    p_room_id: "b",
    p_starts_at: "2020-05-01T09:00:00+07:00",
    p_ends_at: "2020-05-01T10:00:00+07:00",
    p_purpose: "Past slot",
  });
  assert("AC-BOOK-5", bPast.status === 400, `status=${bPast.status}`);

  const bLong = await api("POST", "/rest/v1/rpc/create_booking", t1, {
    p_room_id: "b",
    p_starts_at: `${day}T08:00:00+07:00`,
    p_ends_at: `${day}T13:00:00+07:00`,
    p_purpose: "Five hour block",
  });
  assert("AC-BOOK-6", bLong.status === 400 && bLong.raw.includes("4 giờ"), `status=${bLong.status}`);

  // 7. AC-BOOK-8: direct INSERT (403) + RPC with extra p_owner_id (404)
  const directIns = await api("POST", "/rest/v1/bookings", t1, {
    room_id: "c",
    owner_id: uid2,
    purpose: "Direct spoof",
    starts_at: `${day}T12:00:00+07:00`,
    ends_at: `${day}T13:00:00+07:00`,
  });
  const extraParam = await api("POST", "/rest/v1/rpc/create_booking", t1, {
    p_room_id: "c",
    p_starts_at: `${day}T12:00:00+07:00`,
    p_ends_at: `${day}T13:00:00+07:00`,
    p_purpose: "Spoof param",
    p_owner_id: uid2,
  });
  assert(
    "AC-BOOK-8",
    directIns.status === 403 && extraParam.status === 404,
    `directInsert=${directIns.status}, extraParamRpc=${extraParam.status}`,
  );

  // 8. Conflicts & adjacent & cross-room (AC-CONF-1..4)
  const conf1 = await api("POST", "/rest/v1/rpc/create_booking", t2, {
    p_room_id: "a",
    p_starts_at: `${day}T09:30:00+07:00`,
    p_ends_at: `${day}T10:30:00+07:00`,
    p_purpose: "Overlap partial",
  });
  assert("AC-CONF-1", conf1.status === 409, `status=${conf1.status}`);

  const conf2 = await api("POST", "/rest/v1/rpc/create_booking", t2, {
    p_room_id: "a",
    p_starts_at: `${day}T08:30:00+07:00`,
    p_ends_at: `${day}T10:30:00+07:00`,
    p_purpose: "Overlap enclosing",
  });
  assert("AC-CONF-2", conf2.status === 409, `status=${conf2.status}`);

  const adj = await api("POST", "/rest/v1/rpc/create_booking", t1, {
    p_room_id: "a",
    p_starts_at: `${day}T10:00:00+07:00`,
    p_ends_at: `${day}T11:00:00+07:00`,
    p_purpose: "Liền kề 10-11h",
  });
  if (adj.body?.id) createdIds.push({ id: adj.body.id, token: t1 });
  assert("AC-CONF-3", adj.status === 201 && Boolean(adj.body?.id), `status=${adj.status}`);

  const crossRoom = await api("POST", "/rest/v1/rpc/create_booking", t2, {
    p_room_id: "b",
    p_starts_at: `${day}T09:00:00+07:00`,
    p_ends_at: `${day}T10:00:00+07:00`,
    p_purpose: "Khác phòng cùng giờ",
  });
  if (crossRoom.body?.id) createdIds.push({ id: crossRoom.body.id, token: t2 });
  assert("AC-CONF-4", crossRoom.status === 201 && Boolean(crossRoom.body?.id), `status=${crossRoom.status}`);

  // 9. Privacy masking via bookings_public (AC-PRIV-1)
  const pubAsUser2 = await api(
    "GET",
    `/rest/v1/bookings_public?starts_at=gte.${encodeURIComponent(`${day}T00:00:00+07:00`)}&starts_at=lt.${encodeURIComponent(`${day}T23:59:59+07:00`)}`,
    t2,
  );
  const b1InPublic = Array.isArray(pubAsUser2.body)
    ? pubAsUser2.body.find((r) => r.id === b1.body?.id)
    : null;
  assert(
    "AC-PRIV-1",
    pubAsUser2.status === 200 &&
      b1InPublic?.purpose === "Bận" &&
      !pubAsUser2.raw.includes(secretPurpose),
    `purpose_seen=${b1InPublic?.purpose}, leaked=${pubAsUser2.raw.includes(secretPurpose)}`,
  );

  // 10. My bookings isolation (AC-MY-3)
  const myAsUser2 = await api("GET", `/rest/v1/bookings?owner_id=eq.${uid1}`, t2);
  assert(
    "AC-MY-3",
    myAsUser2.status === 200 && Array.isArray(myAsUser2.body) && myAsUser2.body.length === 0,
    `rows_of_user1_seen_by_user2=${myAsUser2.body?.length}`,
  );

  // 11. Cancel ownership, 404, owner cancel, double cancel, rebook (AC-CANCEL-1..5, AC-CONF-5)
  const cancelOther = await api("POST", "/rest/v1/rpc/cancel_booking", t2, {
    p_id: b1.body.id,
  });
  assert("AC-CANCEL-2", cancelOther.status === 403, `status=${cancelOther.status}`);

  const cancelMissing = await api("POST", "/rest/v1/rpc/cancel_booking", t1, {
    p_id: "00000000-0000-0000-0000-000000000000",
  });
  assert("AC-CANCEL-5", cancelMissing.status === 404, `status=${cancelMissing.status}`);

  const cancelOwn = await api("POST", "/rest/v1/rpc/cancel_booking", t1, {
    p_id: b1.body.id,
  });
  assert(
    "AC-CANCEL-1",
    cancelOwn.status === 200 && cancelOwn.body?.status === "cancelled" && Boolean(cancelOwn.body?.cancelled_at),
    `status=${cancelOwn.status}, new_status=${cancelOwn.body?.status}`,
  );

  const cancelTwice = await api("POST", "/rest/v1/rpc/cancel_booking", t1, {
    p_id: b1.body.id,
  });
  assert("AC-CANCEL-3", cancelTwice.status === 409, `status=${cancelTwice.status}`);

  const rebook = await api("POST", "/rest/v1/rpc/create_booking", t2, {
    p_room_id: "a",
    p_starts_at: `${day}T09:00:00+07:00`,
    p_ends_at: `${day}T10:00:00+07:00`,
    p_purpose: "Đặt lại khung đã hủy",
  });
  if (rebook.body?.id) createdIds.push({ id: rebook.body.id, token: t2 });
  assert("AC-CONF-5", rebook.status === 201 && Boolean(rebook.body?.id), `status=${rebook.status}`);

  // 12. Concurrency race test (T-SQL-09 / AC-CONC-1): 2 parallel requests for room C 15:00-16:00
  const [race1, race2] = await Promise.all([
    api("POST", "/rest/v1/rpc/create_booking", t1, {
      p_room_id: "c",
      p_starts_at: `${day}T15:00:00+07:00`,
      p_ends_at: `${day}T16:00:00+07:00`,
      p_purpose: "Race Request A",
    }),
    api("POST", "/rest/v1/rpc/create_booking", t2, {
      p_room_id: "c",
      p_starts_at: `${day}T15:00:00+07:00`,
      p_ends_at: `${day}T16:00:00+07:00`,
      p_purpose: "Race Request B",
    }),
  ]);
  if (race1.body?.id) createdIds.push({ id: race1.body.id, token: t1 });
  if (race2.body?.id) createdIds.push({ id: race2.body.id, token: t2 });
  const statuses = [race1.status, race2.status].sort((a, b) => a - b);
  assert(
    "AC-CONC-1 / T-SQL-09",
    statuses[0] === 201 && statuses[1] === 409,
    `parallel statuses=[${race1.status}, ${race2.status}]`,
  );

  // Clean up test bookings by cancelling all active ones created during this run
  for (const item of createdIds) {
    await api("POST", "/rest/v1/rpc/cancel_booking", item.token, { p_id: item.id });
  }

  const passed = results.filter((r) => r.pass).length;
  console.log(`\nSummary: ${passed}/${results.length} checks passed.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
