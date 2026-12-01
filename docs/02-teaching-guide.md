# Kịch bản giảng viên

Dùng cùng slide đã nộp. RoomBook là demo của thầy; sinh viên dùng project đã chọn. Các khoảng phút là đề xuất vận hành với 30 phút lý thuyết, không thay thế rubric slide.

## Trước lớp

- Chạy npm ci, npm run build, npm run dev. Mở project trong AI và thử đọc file.
- Giữ starter sạch. Lưu trạng thái trước demo để phân biệt đóng góp.
- Copy mẫu đặc tả thành docs/spec-v1.md khi thực hành, chưa coi mẫu là spec đã duyệt.
- Chuẩn bị Plugin/MCP được phép và tài liệu không nhạy cảm, chạy thử trước lớp. Nếu chưa có, báo phần chưa thực hiện; không coi prompt mô phỏng là minh chứng tool chạy thật.

## Slot 3 — 240 phút

| Phút | Hoạt động | Đầu ra |
|---|---|---|
| 0–30 | Lý thuyết: yêu cầu, AC, UI/API/data, quyết định | Hiểu blueprint |
| 30–60 | Demo đọc starter, hỏi lại, viết một story/AC và luồng | Ví dụ thầy làm |
| 60–70 | Nghỉ | |
| 70–115 | Nhóm rà project, chốt Must-have, viết AC | V1 |
| 115–150 | Rules, quyền, biên, schema/API dự kiến | Thiết kế liên kết |
| 150–160 | Nghỉ | |
| 160–185 | Hai phương án UI, ADR và planned tests | Lý do lựa chọn |
| 185–210 | Phản biện chéo một AC và request flow | Bản sửa hoặc lý do giữ |
| 210–240 | Trình bày, giải thích cá nhân, chốt spec | spec-v1 |

Hỏi: 09:00–10:00 có chặn 10:00–11:00 không? A có được hủy lịch B không? Hai người đặt cùng lúc thì kiểm tra trên UI có đủ không?

Nhóm có SRS/schema tốt rà soát và dẫn bằng chứng, không viết lại chỉ để đổi tên. Giữ yêu cầu slide 31: PRD 2–3 trang, stories/AC, thiết kế, hai UI, ADR, trace. Mỗi người giải thích một giả định/AC; chấm theo rubric 70% nhóm + 30% cá nhân.

## Slot 4 — 240 phút

| Phút | Hoạt động | Đầu ra |
|---|---|---|
| 0–30 | Vertical slice, kiểm soát agent, Skill/Plugin/MCP, quyền | Hiểu quy trình |
| 30–60 | Demo từ spec: plan, duyệt, làm nhỏ, review/verify; công cụ thật | Ví dụ |
| 60–70 | Nghỉ | |
| 70–120 | Làm luồng UI/API/DB đã duyệt | V1 và SHA/phiên bản |
| 120–150 | Kiểm tra rules, quyền, persistence; sửa/retest | V2 hoặc lý do giữ V1 |
| 150–160 | Nghỉ | |
| 160–185 | Hai người reuse Skill, Plugin, MCP read | Input/output thật |
| 185–205 | Peer-check, human review, evidence index | mvp-v1 |
| 205–240 | Demo luồng thật, Q&A, exit ticket | Giải thích cá nhân |

Không giao toàn bộ app trong một prompt. Xem diff, chạy kiểm tra sau thay đổi. Build xanh chưa chứng minh AC. Không dùng client tự đổi userId rồi coi là có phân quyền an toàn.

Mạch nói: “Web đã thể hiện ý tưởng. Slot 3 xác định chính xác phải làm gì. Slot 4 làm một luồng chạy thật và đưa bằng chứng.”

Nguồn: Slot 3 https://www.canva.com/design/DAHcQ2OBCCo/B35328xAzPTGsEY7AR12SQ/edit ; Slot 4 https://www.canva.com/design/DAHcQ3GqHUM/V_ocx2TpG-qxM2HDwFzVXg/edit . Đây là project theo ví dụ slide, không phải mã nguồn xuất từ Canva.
