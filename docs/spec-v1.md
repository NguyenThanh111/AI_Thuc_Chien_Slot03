# RoomBook — spec-v1

Nhóm: … | Người rà: … | Ngày: 02/12/2026 | Version: v1 (chưa duyệt)

> Nguồn: phỏng vấn khách hàng ngày 02/12/2026 + hiện trạng `src/App.tsx`, `src/data.ts`.
> Trạng thái: **design, chưa triển khai**. Không có dòng code nào được viết từ spec này.
> Giảng viên duyệt xong mới chuyển sang slot 4.

## 1. PRD

### Người dùng và vấn đề

Sinh viên cần phòng học nhóm trong khuôn viên. Hiện tại việc giữ phòng diễn ra qua chat nhóm: không ai biết phòng nào trống, hai nhóm cùng giờ phát hiện trùng khi đã tới cửa, và không có chỗ tra cứu "mình đã đặt gì".

Bản starter đã có trang giới thiệu và bảng lịch minh họa. Toàn bộ dữ liệu là hằng số trong `src/data.ts`; nút đặt phòng chỉ bật một dòng thông báo (`App.tsx:724`). **Không có chức năng nghiệp vụ nào đang chạy.**

### Mục tiêu

Một sinh viên đã đăng nhập có thể: xem lịch trống theo phòng/ngày, đặt phòng, thấy lịch của mình sau khi reload, hủy lịch của mình. Hệ thống từ chối dữ liệu sai, lịch trùng và thao tác của người không sở hữu.

### Must-have

| Mã | Yêu cầu |
|---|---|
| R1 | Đăng nhập bằng Supabase Auth (email + mật khẩu) |
| R2 | Xem lịch theo phòng và ngày, chỉ hiện lịch đang hoạt động |
| R3 | Đặt phòng: phòng, ngày, giờ bắt đầu/kết thúc, mục đích |
| R4 | Từ chối lịch trùng trong cùng phòng, cho phép hai lịch liền kề |
| R5 | "Lịch của tôi": gồm cả lịch đã hủy |
| R6 | Chỉ chủ lịch hủy được; trạng thái hủy bền qua reload |
| R7 | Dữ liệu lưu ở Postgres, reload vẫn còn |
| R8 | Deploy bản chạy được, có URL và bằng chứng |

### Ngoài phạm vi

Thanh toán, lịch lặp, email/SMS nhắc lịch, duyệt nhiều cấp, vai trò admin, đặt phòng theo sức chứa, tìm phòng trống tự động, đổi giờ lịch đã tạo, xuất lịch, thông báo realtime.

### Giả định

- Mỗi người dùng chỉ có một danh tính; không có tài khoản dùng chung.
- Nhóm trưởng sở hữu Supabase project và Vercel project, mời thành viên.
- Giảng viên chấp nhận Supabase + Vercel làm stack của bài.

### Câu hỏi mở

| Mã | Câu hỏi | Ảnh hưởng nếu đổi |
|---|---|---|
| Q1 | Giảng viên có bắt buộc backend tự viết thay vì Supabase không? | Đổi toàn bộ tầng API và cách chứng minh 403 |
| Q2 | Có giới hạn email theo domain trường không? | Thêm bước chặn đăng ký ngoài domain |
| Q3 | Có cần xem được lịch đã hủy của người khác không? | Đổi view che cột và AC bảo mật |
| Q4 | Bằng chứng nghiệm thu nộp dạng gì (ảnh, video, log)? | Đổi evidence index, không đổi code |
| Q5 | Tài khoản demo tạo tay trong dashboard hay cần màn hình đăng ký? | Có đăng ký thì thêm 1 view + AC; tạo tay thì chỉ thêm tài liệu handoff |

### Fact / assumption / decision

| ID | Loại | Nội dung | Nguồn | Người xác nhận |
|---|---|---|---|---|
| D1 | decision | Supabase Auth, email + mật khẩu, tắt xác nhận email ở môi trường demo | Khách hàng chốt câu 1 | Khách hàng |
| D2 | decision | Không có admin; mọi người dùng đã đăng nhập đều được đặt | Khách hàng chốt câu 1 | Khách hàng |
| D3 | decision | 08:00–18:00, bước 15 phút, Asia/Ho_Chi_Minh | Khách hàng chốt câu 2 | Khách hàng |
| D4 | decision | Tối đa 4 giờ/lịch, `start < end`, chặn giờ quá khứ, không giới hạn đặt trước | Khách hàng chốt câu 2 | Khách hàng |
| D5 | decision | Trùng chỉ xét trong cùng phòng | Khách hàng chốt câu 2 | Khách hàng |
| D6 | decision | Hủy = `status = cancelled`, giữ bản ghi, khung giờ đặt lại được | Khách hàng chốt câu 3 | Khách hàng |
| D7 | decision | Hủy được bất kỳ lúc nào, kể cả sau giờ bắt đầu | Khách hàng chốt câu 3 | Khách hàng |
| D8 | decision | Thêm view "Lịch của tôi" + dialog đặt phòng; giữ 3 view cũ; không thêm router | Khách hàng chốt câu 4 | Khách hàng |
| D9 | decision | Chủ lịch thấy mục đích, người khác thấy "Bận" | Khách hàng chốt câu 5 | Khách hàng |
| D10 | decision | Vercel + Supabase Cloud | Khách hàng chốt câu 6 | Khách hàng |
| A1 | assumption | 3 phòng A/B/C là toàn bộ phòng của bài | `src/data.ts:1` | Cần giảng viên xác nhận |
| A2 | assumption | Không ai cần xóa phòng | Hiện trạng | Nhóm |

## 2. Stories và AC

### Story S1 — Đăng nhập

Là sinh viên, tôi muốn đăng nhập bằng email trường để lịch đặt gắn đúng danh tính.

| AC ID | Given | When | Then quan sát được | Tác động dữ liệu |
|---|---|---|---|---|
| AC-AUTH-1 | Chưa đăng nhập | Mở app | Thấy trang đăng nhập; nav "Lịch của tôi" không hiện | Không đọc/ghi booking |
| AC-AUTH-2 | Có tài khoản | Đăng nhập đúng | Header hiện email, avatar đổi thành nút đăng xuất | Một phiên Supabase được tạo |
| AC-AUTH-3 | Có tài khoản | Đăng nhập sai mật khẩu | Báo "Email hoặc mật khẩu không đúng"; vẫn ở trang đăng nhập | Không tạo phiên |

### Story S2 — Xem lịch

Là sinh viên, tôi muốn thấy phòng nào đang bận trong ngày để chọn giờ trống.

| AC ID | Given | When | Then quan sát được | Tác động dữ liệu |
|---|---|---|---|---|
| AC-SCH-1 | Có 3 lịch active ngày 03/12/2026, mỗi lịch nằm gọn trong một giờ khác nhau | Mở "Lịch phòng", chọn ngày 03/12/2026 | Bảng 10 cột 08:00–17:00 (cột cuối là khung 17:00–18:00), đúng 3 ô có lịch, ô của người khác ghi "Bận" | Chỉ đọc |
| AC-SCH-2 | Không có lịch trong ngày | Chọn ngày đó | Bảng hiện đủ phòng, toàn ô trống, không lỗi | Chỉ đọc |
| AC-SCH-3 | Có lịch đã hủy 09:00–10:00 | Xem lịch ngày đó | Ô 09:00 trống | Chỉ đọc; lịch hủy không chiếm phòng |
| AC-SCH-4 | Có lịch active 09:30–10:30 | Xem lịch ngày đó | Cùng một block hiện ở ô 09:00 và ô 10:00, mỗi nơi ghi nhãn "09:30–10:30"; không hiện 2 lịch khác nhau | Chỉ đọc |

### Story S3 — Đặt phòng

Là sinh viên, tôi muốn đặt phòng với giờ cụ thể để giữ chỗ cho buổi học nhóm.

| AC ID | Given | When | Then quan sát được | Tác động dữ liệu |
|---|---|---|---|---|
| AC-BOOK-1 | Đã đăng nhập, ô trống | Đặt phòng A 03/12/2026 09:00–10:00, mục đích "Học nhóm React" | Dialog đóng, lịch hiện trong bảng và trong "Lịch của tôi" | Thêm 1 dòng `active`, `owner_id` = user hiện tại |
| AC-BOOK-2 | Đã đăng nhập | Giờ kết thúc ≤ giờ bắt đầu | Nút xác nhận bị chặn; báo "Giờ kết thúc phải sau giờ bắt đầu" | Không ghi |
| AC-BOOK-3 | Đã đăng nhập | Gọi RPC với giờ lệch bước 15 phút (09:07) | 400, message "giờ phải theo bước 15 phút" | Không ghi |
| AC-BOOK-4 | Đã đăng nhập | Gọi RPC với 07:00 hoặc kết thúc sau 18:00 | 400, message "ngoài giờ mở cửa" | Không ghi |
| AC-BOOK-5 | Đã đăng nhập | Chọn ngày/giờ đã qua | Báo không đặt được thời gian đã qua | Không ghi |
| AC-BOOK-6 | Đã đăng nhập | Thời lượng 5 giờ | Báo tối đa 4 giờ | Không ghi |
| AC-BOOK-7 | Đã đăng nhập | Mục đích rỗng hoặc 1 ký tự, hoặc 81 ký tự | Báo độ dài 3–80, không gửi request | Không ghi |
| AC-BOOK-8 | Đã đăng nhập | Gửi `INSERT` trực tiếp vào `bookings`, hoặc gọi RPC kèm `p_owner_id` của người khác | INSERT bị 403; RPC trả 404 vì không có tham số đó và không ghi gì. Không có đường nào để tự gán chủ lịch | Không ghi |

### Story S4 — Chống trùng

Là sinh viên, tôi muốn hệ thống chặn hai lịch chồng giờ trong cùng phòng.

| AC ID | Given | When | Then quan sát được | Tác động dữ liệu |
|---|---|---|---|---|
| AC-CONF-1 | Phòng A đã có 09:00–10:00 | Đặt 09:30–10:30 cùng phòng | Báo "Khung giờ này đã có người đặt", dialog còn mở, giờ đã nhập còn nguyên | Không ghi; số dòng không đổi |
| AC-CONF-2 | Phòng A đã có 09:00–10:00 | Đặt 08:30–10:30 (bao chứa) | Từ chối như AC-CONF-1 | Không ghi |
| AC-CONF-3 | Phòng A đã có 09:00–10:00 | Đặt 10:00–11:00 cùng phòng | Thành công | Thêm 1 dòng `active` |
| AC-CONF-4 | Phòng A đã có 09:00–10:00 | Đặt 09:00–10:00 phòng B | Thành công | Thêm 1 dòng `active` phòng B |
| AC-CONF-5 | Phòng A có lịch `cancelled` 09:00–10:00 | Đặt lại 09:00–10:00 phòng A | Thành công | Thêm 1 dòng `active`; dòng cũ giữ `cancelled` |

### Story S5 — Lịch của tôi

Là sinh viên, tôi muốn xem lại mọi lịch mình đã đặt.

| AC ID | Given | When | Then quan sát được | Tác động dữ liệu |
|---|---|---|---|---|
| AC-MY-1 | Có 2 lịch active và 1 lịch cancelled | Mở "Lịch của tôi" | 3 dòng, sắp xếp giờ bắt đầu tăng dần; dòng hủy có nhãn "Đã hủy", không có nút hủy | Chỉ đọc |
| AC-MY-2 | Chưa có lịch nào | Mở "Lịch của tôi" | Hiện trạng thái rỗng + nút "Đặt phòng" | Chỉ đọc |
| AC-MY-3 | Có lịch của người khác | Mở "Lịch của tôi" | Không thấy lịch người khác | Chỉ đọc |

### Story S6 — Hủy và quyền sở hữu

Là chủ lịch, tôi muốn hủy lịch của mình; người khác không được hủy.

| AC ID | Given | When | Then quan sát được | Tác động dữ liệu |
|---|---|---|---|---|
| AC-CANCEL-1 | Tôi sở hữu lịch active | Bấm Hủy và xác nhận | Dòng đổi sang "Đã hủy"; bảng lịch trống ô đó | `status = cancelled`, `cancelled_at` được ghi; các cột khác không đổi |
| AC-CANCEL-2 | Lịch của người khác, tôi đã đăng nhập | Gọi thẳng API hủy bằng id đó | Nhận 403; UI báo không có quyền | Không đổi dòng nào |
| AC-CANCEL-3 | Lịch của tôi đã hủy | Hủy lần hai | Nhận 409; báo lịch đã hủy trước đó | Không đổi |
| AC-CANCEL-4 | Chưa đăng nhập | Gọi API hủy | Nhận 401 | Không đổi |
| AC-CANCEL-5 | Lịch id không tồn tại | Hủy | Nhận 404 | Không đổi |

### Story S7 — Bền dữ liệu và đồng thời

| AC ID | Given | When | Then quan sát được | Tác động dữ liệu |
|---|---|---|---|---|
| AC-DATA-1 | Đã đặt 1 lịch | F5 trang | Lịch vẫn còn trong bảng và "Lịch của tôi" | Không đổi |
| AC-CONC-1 | Phòng A trống 09:00–10:00 | Hai request đặt cùng khung, gửi đồng thời | Đúng 1 request thành công, 1 nhận 409 | Cuối cùng đúng 1 dòng `active` |

### Story S8 — Riêng tư và nghiệm thu

| AC ID | Given | When | Then quan sát được | Tác động dữ liệu |
|---|---|---|---|---|
| AC-PRIV-1 | User X đặt "Ôn thi giải tích" | User Y xem bảng lịch | Ô đó ghi "Bận", không có chuỗi "Ôn thi giải tích" trong response | Chỉ đọc qua view che cột |
| AC-DEPLOY-1 | Bản build trên Vercel | Mở URL công khai, đăng nhập, đặt 1 lịch | Luồng chạy đúng như local | Ghi vào DB production |

## 3. Hai phương án UI

Giữ nguyên 3 view `overview`, `schedule`, `learning`, toàn bộ token màu/typography hiện có. Chỉ thêm view `login`, `my-bookings` (D8).

### Phương án 1 — Dialog phủ trang (chọn)

Nút "Đặt phòng" mở `<dialog>` giữa màn hình, nền mờ. Nội dung: chọn phòng (chip như bộ lọc hiện tại), ngày, giờ bắt đầu/kết thúc (hai `<select>` bước 15 phút), mục đích, nút Hủy/Xác nhận.

```
┌─────────────────────────────┐
│  Đặt phòng               ×  │
│  [Phòng A] [Phòng B] [C]    │
│  Ngày    [03/12/2026]       │
│  Từ      [09:00]            │
│  Đến     [10:00]            │
│  Mục đích [Học nhóm React ] │
│              [Hủy] [Xác nhận]│
└─────────────────────────────┘
```

### Phương án 2 — Panel trượt bên phải

Form chiếm 380px bên phải, bảng lịch thu hẹp lại. Trên 375px panel phủ toàn màn hình.

| Tiêu chí | P1 Dialog | P2 Panel |
|---|---|---|
| Tái dùng style | `.rb-card-white` + `--shadow-hover` | như P1 |
| Bảng lịch phía sau | Giữ nguyên kích thước | Bị ép hẹp, 10 cột cuộn nhiều hơn |
| Bàn phím | Focus trap, Esc đóng | Focus trap, Esc đóng |
| Mobile 375px | Dialog gần full-width, cuộn dọc trong dialog | Toàn màn hình, giống trang mới |
| Công sức | Thấp hơn | Cao hơn (thêm state mở/đóng panel) |

**Chọn P1** vì không làm hẹp bảng 10 cột và ít code hơn.

### Bảng lịch giữ nguyên dạng lưới giờ

Lịch đặt theo bước 15 phút nhưng bảng vẫn một cột một giờ (08:00 … 17:00). Mỗi ô hiển thị **mọi lịch active giao với giờ đó**, kèm giờ chính xác của lịch:

```
Ô 09:00 của Phòng A:
  Học nhóm React
  09:30–10:30
```

Một lịch 09:30–10:30 xuất hiện ở cả ô 09:00 và ô 10:00 với cùng nội dung, không phải hai bản ghi (AC-SCH-4). Lý do: giữ đúng bảng hiện có, không phải vẽ block định vị theo phút; nếu đổi sang cột 15 phút thì thành 40 cột, không đọc được trên mobile.

### Giá trị sai đến từ đâu

Hai `<select>` giờ chỉ sinh ra giá trị hợp lệ (08:00–18:00, bước 15 phút), nên người dùng bình thường không tạo được 09:07 hay 07:00. Các AC-BOOK-3/4 vì vậy kiểm ở tầng RPC, không qua UI. Dialog vẫn hiện message phòng thủ nếu response trả 400, nhưng không thiết kế control cho phép nhập sai chỉ để chứng minh validation.

### Trạng thái

- **Loading**: nút Xác nhận disabled + chữ "Đang lưu…"; bảng lịch có skeleton 3 dòng.
- **Empty**: "Lịch của tôi" hiện câu hướng dẫn + nút Đặt phòng.
- **Error**: lỗi nằm trong dialog, cạnh trường gây lỗi; lỗi mạng hiện banner `rb-notice`.
- **Success**: dialog đóng, dòng mới có animation nhẹ nếu không bật reduced-motion, banner "Đã đặt phòng".
- **Bàn phím**: Tab đi đúng thứ tự, Esc đóng dialog, focus trả về nút đã mở.
- **375px**: dialog `width: min(100% - 24px, 480px)`, bảng lịch cuộn ngang như hiện tại.

Phần mới là **thiết kế mới**, không có trong starter: trang đăng nhập, dialog, danh sách lịch của tôi.

## 4. Flow, data, API

### Luồng đặt phòng

```
Sinh viên → Dialog (React)
          → supabase.auth (JWT)
          → RPC create_booking(room_id, starts_at, ends_at, purpose)
          → Postgres: RLS + CHECK + EXCLUDE
          → 201 {id} ─→ refetch bảng lịch + lịch của tôi
                     ↘ 400/401/409 → hiện lỗi trong dialog
```

### Thực thể

| Thực thể | Thuộc tính | Quan hệ / ràng buộc | AC |
|---|---|---|---|
| `rooms` | `id` text PK, `name`, `capacity` int > 0, `location`, `sort_order` | Seed A/B/C; không xóa | AC-SCH-1 |
| `bookings` | `id` uuid PK, `room_id` FK → rooms, `owner_id` uuid → auth.users, `purpose` text, `starts_at` timestamptz, `ends_at` timestamptz, `status` text, `created_at`, `cancelled_at` | Xem ràng buộc bên dưới | AC-BOOK-*, AC-CONF-*, AC-CANCEL-* |

Ràng buộc trên `bookings`:

- `CHECK (ends_at > starts_at)`
- `CHECK (ends_at - starts_at <= interval '4 hours')`
- `CHECK (char_length(btrim(purpose)) between 3 and 80)`
- `CHECK (status in ('active','cancelled'))`
- `CHECK` giờ địa phương nằm trong `[08:00, 18:00)`, phút chia hết 15, giây = 0
- `EXCLUDE USING gist (room_id WITH =, tstzrange(starts_at, ends_at, '[)') WITH &&) WHERE (status = 'active')`
- `starts_at > now()` không đặt được bằng CHECK (phụ thuộc thời điểm) → chặn trong RPC.

### Quyền (RLS)

| Bảng/view | SELECT | INSERT | UPDATE |
|---|---|---|---|
| `bookings` | Chỉ `owner_id = auth.uid()` | Qua RPC | Qua RPC |
| `bookings_public` (view, che `purpose` khi không phải chủ) | `authenticated` | — | — |
| `rooms` | `authenticated` | — | — |

### API dự kiến

| API | Input | Thành công | Lỗi | Quyền | Tác động dữ liệu |
|---|---|---|---|---|---|
| `POST /auth/v1/token?grant_type=password` | email, password | 200 + session | 400 | công khai | Không ghi bảng nghiệp vụ |
| `GET /rest/v1/rooms` | — | 200 danh sách 3 phòng | 401 | authenticated | Chỉ đọc |
| `GET /rest/v1/bookings_public?starts_at=gte.&lt.` | khoảng ngày | 200, `purpose` đã che | 401 | authenticated | Chỉ đọc |
| `POST /rest/v1/rpc/create_booking` | `p_room_id`, `p_starts_at`, `p_ends_at`, `p_purpose` | 201 + `id` | 400 sai dữ liệu, 401 chưa đăng nhập, 409 trùng | authenticated; `owner_id` lấy từ `auth.uid()` | Thêm 1 dòng `active` |
| `POST /rest/v1/rpc/cancel_booking` | `p_id` | 200 | 401, 403 không phải chủ, 404 không tồn tại, 409 đã hủy | authenticated | `status`, `cancelled_at` |
| `GET /rest/v1/bookings?owner_id=eq.` | — | 200 gồm cả `cancelled` | 401 | chủ sở hữu | Chỉ đọc |

Ánh xạ lỗi: `42501` → 403, `P0001` với message đã định nghĩa → 400, `23P01` (exclusion) → 409, không có dòng → 404. Client không tự quyết mã lỗi.

## 5. ADR

| Mã | Vấn đề | Phương án A | Phương án B | Trade-off | Chọn | Lý do |
|---|---|---|---|---|---|---|
| ADR-01 | Xác thực | Supabase Auth | Tự viết auth + JWT | A ít code, phụ thuộc dịch vụ; B kiểm soát nhưng phải tự làm session, hash, reset | A | D1; rubric cần danh tính server xác minh, không cần tự viết auth |
| ADR-02 | Chống trùng đồng thời | `SELECT` rồi `INSERT` trong transaction | `EXCLUDE` constraint trên DB | A dễ đọc nhưng vẫn thua race ở mức READ COMMITTED; B chặn ở tầng lưu trữ, lỗi trả về mã rõ | B | AC-CONC-1 chỉ đạt nếu DB tự chặn |
| ADR-03 | Hủy lịch | `status = cancelled` | `DELETE` | A giữ lịch sử, chứng minh được 403/409; B gọn nhưng mất bằng chứng | A | D6, AC-CANCEL-* |
| ADR-04 | UI đặt phòng | Dialog | Panel trượt | P1 ít code, không ép hẹp bảng 10 cột | P1 | Mục 3 |
| ADR-05 | Che mục đích | View `bookings_public` | Che ở client | Che ở client không phải bảo mật: gọi thẳng API vẫn đọc được | View | AC-PRIV-1 |
| ADR-06 | Deploy | Vercel | GitHub Pages | Pages vỡ đường dẫn con và redirect auth | Vercel | D10 |

## 6. Traceability

| Requirement | AC | UI/API/data | Planned test | Bằng chứng hiện có |
|---|---|---|---|---|
| R1 | AC-AUTH-1..3 | `LoginView` / `/auth/v1/token` | T-E2E-01 | Đạt — Playwright trên `https://roombook-slot03.vercel.app` (clean logged-out `dbCalls=[]`, sai mật khẩu báo đúng `"Email hoặc mật khẩu không đúng"`, đăng nhập hiện email + nút đăng xuất) |
| R2 | AC-SCH-1..4 | `ScheduleView` + `bookings_public` | T-E2E-02 | Đạt — 10 cột `08:00..17:00`, lịch `09:30–10:30` hiển thị ở cả 2 ô `09:00` và `10:00` cùng nhãn `09:30–10:30`, lịch người khác ghi `"Bận"` |
| R3 | AC-BOOK-1, 2..7 | `BookingDialog` / `create_booking` / `bookings` | T-SQL-01, T-E2E-03 | Đạt — `supabase/tests/booking-rules.sql` (`ALL_SQL_TESTS_PASSED`) + `scripts/verify-supabase.mjs` (22/22 pass) + Playwright E2E |
| R4 | AC-CONF-1..5 | `EXCLUDE USING gist` + `create_booking` | T-SQL-02..05 | Đạt — `409` cho overlap & enclosing (dialog giữ mở và giữ nguyên input), `201` cho liền kề, khác phòng và đặt lại khung đã hủy |
| R5 | AC-MY-1..3 | `MyBookingsView` / `bookings` | T-E2E-04 | Đạt — sắp xếp `starts_at ASC`, hiện cả `active` và `cancelled`, RLS cách ly chủ lịch (`AC-MY-3`: 0 dòng user khác) |
| R6 | AC-CANCEL-1..5 | Nút Hủy + xác nhận / `cancel_booking` / RLS | T-SQL-06..08, T-E2E-05 | Đạt — `200` chủ lịch, `401` chưa đăng nhập, `403` người khác, `404` id không tồn tại, `409` hủy lần hai; reload vẫn giữ `"Đã hủy"` |
| R7 | AC-DATA-1 | Postgres (`eyultorxgeidruiekwib.supabase.co`) | T-E2E-06 | Đạt — reload F5 trên production Vercel vẫn đọc lại bản ghi thật từ Postgres |
| R8 | AC-DEPLOY-1 | Vercel (`https://roombook-slot03.vercel.app`) | T-E2E-07 | Đạt — URL công khai HTTP 200, chạy đầy đủ đăng nhập → đặt phòng → F5 → hủy lịch trên DB production |
| (đồng thời) | AC-CONC-1 | `EXCLUDE USING gist` | T-SQL-09 (hai request song song) | Đạt — `scripts/verify-supabase.mjs` gửi 2 request song song `Promise.all` cho cùng phòng C 15:00–16:00 → nhận đúng `[201, 409]` |
| (riêng tư) | AC-PRIV-1 | `bookings_public` | T-SQL-10 | Đạt — `purpose_seen="Bận"`, `leakedInDom=false`, `leakedInNet=false` |
| (bảo mật) | AC-BOOK-8 | RPC + RLS + table grants | T-SQL-11 | Đạt — `POST /rest/v1/bookings` trả `403`, `create_booking` kèm `p_owner_id` trả `404` |

### Môi trường & Tài khoản thử nghiệm

- **Production URL (Vercel):** `https://roombook-slot03.vercel.app`
- **Supabase Cloud Project:** `roombook-slot03` (`https://eyultorxgeidruiekwib.supabase.co`, region `ap-southeast-1`)
- **Repository:** `https://github.com/NguyenThanh111/AI_Thuc_Chien_Slot03`
- **GitHub Project Board:** `https://github.com/users/NguyenThanh111/projects/4`
- **Tài khoản demo (đã xác nhận email):** `sv1@roombook.edu.vn` và `sv2@roombook.edu.vn` (mật khẩu demo: `RoomBook@2026`)

### Planned tests

| Mã | Cách chạy | Kỳ vọng |
|---|---|---|
| T-SQL-01..11 | Script `supabase/tests/booking-rules.sql`, đặt `request.jwt.claims` cho 2 user giả lập, chạy trong transaction rồi rollback | Đúng mã lỗi từng AC; số dòng không đổi với case bị từ chối |
| T-SQL-09 | Hai kết nối đồng thời (psql hoặc script Node), không dùng SQL editor một phiên | 1 thành công, 1 nhận `23P01` |
| T-E2E-01..07 | Trình duyệt thật, 2 tài khoản, 375px và desktop; chụp Network + response | Luồng đúng; ghi rõ bước nào chưa chạy |

**Chạy ở đâu:** T-SQL-01..08, 10, 11 chạy trên SQL editor của Supabase project nhóm. T-SQL-09 cần hai kết nối đồng thời nên phải dùng `psql`/script Node với DB password, hoặc Supabase CLI local; SQL editor một phiên **không** chứng minh được race. Nếu nhóm chưa có DB password hoặc CLI thì ghi "chưa chạy T-SQL-09", không suy ra kết quả.

Bài học từ starter: build xanh và render lại hằng số **không** phải persistence. Chỉ tính bằng chứng khi thấy dòng trong DB và response thật.

## 7. Review

Phản hồi nhóm bạn: …

V1 → V2 hoặc lý do giữ: …

Mỗi người: phần làm, một giả định và cách kiểm chứng: …

Phạm vi cuối: R1–R8 như trên | Giảng viên duyệt/cần sửa: **chưa duyệt**
