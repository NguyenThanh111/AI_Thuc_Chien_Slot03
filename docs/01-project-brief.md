# RoomBook — project brief

## Bối cảnh và điểm xuất phát

Sinh viên cần phòng học nhóm. RoomBook dự kiến cung cấp danh sách phòng, lịch, tạo và hủy lịch của mình. Thầy demo RoomBook; sinh viên áp dụng cho đề tài riêng.

Starter đã có React UI và bộ lọc. src/data.ts chứa mẫu cố định; chưa có người dùng đã xác thực, API hoặc DB.

## MVP đề xuất để chốt ở slot 3

- Xem phòng và lịch theo ngày/phòng.
- Tạo lịch với phòng, ngày, giờ bắt đầu/kết thúc, mục đích.
- Xem lịch của mình và hủy lịch do mình tạo.
- Lưu qua API; reload vẫn có dữ liệu.
- Từ chối dữ liệu sai, lịch trùng và thao tác sai quyền.

Quy tắc theo ví dụ slide: khoảng [start,end); hai lịch liền kề được phép; chỉ chủ lịch được hủy; thao tác bị từ chối không làm đổi dữ liệu; lịch hủy không chiếm phòng. Slide minh họa 409 cho xung đột và 403 cho người không được phép hủy.

## Cần hỏi và chốt

1. Đăng nhập bằng gì, server xác minh danh tính thế nào?
2. Giờ hoạt động, thời lượng, ngày quá khứ và múi giờ?
3. Ai được tạo lịch, có quản trị trong MVP không?
4. Hủy là đổi trạng thái hay xóa? Có đặt lại khung đã hủy không?
5. Bảo vệ trước hai yêu cầu đồng thời thế nào?

Đề xuất múi giờ Asia/Ho_Chi_Minh; chốt cách lưu/truyền giờ trong spec. Ngày 02/12/2026 trên UI chỉ là mẫu.

Ngoài phạm vi đề xuất: thanh toán, lịch lặp, SMS/email, duyệt nhiều cấp. Chỉ mở rộng sau khi luồng chính đạt.

Slot 3 nộp spec-v1 được duyệt: PRD/AC, UI/API/data, ADR, trace và planned tests. Slot 4 nộp mvp-v1 có luồng thật cùng bằng chứng review, kiểm tra, Skill/Plugin/MCP theo rubric.
