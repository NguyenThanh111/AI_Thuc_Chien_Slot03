# RoomBook — mẫu spec-v1 (chưa điền, chưa duyệt)

Nhóm: … | Người rà: … | Ngày: … | Version: …

## 1. PRD

Theo rubric: 2–3 trang mô tả người dùng, vấn đề, mục tiêu, Must-have, ngoài phạm vi, giả định, câu hỏi mở. Dùng tài liệu hiện có nếu đã đáp ứng.

| ID | Fact/assumption/decision | Nội dung | Nguồn/lý do | Người xác nhận |
|---|---|---|---|---|
| … | … | … | … | … |

## 2. Stories và AC

Story [ID]: Là [vai trò], tôi muốn [hành vi] để [giá trị].

| AC ID | Given | When | Then quan sát được | Tác động dữ liệu |
|---|---|---|---|---|
| … | … | … | … | … |

Bao phủ thành công, dữ liệu sai, quyền, trùng giờ, liền kề. Ghi câu hỏi đồng thời. Không dùng “hoạt động đúng” làm Then.

## 3. Hai phương án UI

Mô tả, so sánh, chọn một. Loading/empty/error/success, bàn phím, 375px. Ghi rõ phần mới là thiết kế.

## 4. Flow, data, API

Sơ đồ: người dùng → UI → API → server → dữ liệu → phản hồi.

| Thực thể | Thuộc tính dự kiến | Quan hệ/ràng buộc | AC |
|---|---|---|---|
| … | … | … | … |

| API dự kiến | Input | Thành công | Lỗi | Quyền | Tác động dữ liệu |
|---|---|---|---|---|---|
| … | … | … | … | … | … |

Chốt giờ/múi giờ, active/cancelled, ownership, bảo vệ xung đột trên server. API này là thiết kế, chưa có triển khai.

## 5. ADR

Vấn đề: … | Phương án A: … | B: … | Trade-off: … | Chọn: … | Lý do: …

## 6. Traceability

| Requirement | AC | UI/API/data | Planned test | Bằng chứng hiện có/chưa có |
|---|---|---|---|---|
| … | … | … | … | … |

## 7. Review

Phản hồi nhóm bạn: …

V1 → V2 hoặc lý do giữ: …

Mỗi người: phần làm, một giả định và cách kiểm chứng: …

Phạm vi cuối: … | Giảng viên duyệt/cần sửa: …
