# Prompt từng chặng

Dùng trong project đang mở. Thay [ngoặc] bằng thông tin thật. Thầy dùng RoomBook; nhóm thay bằng project riêng.

## 1. Đọc hiện trạng — slot 3

> Đọc mã nguồn RoomBook. Chỉ ra giao diện/tương tác đã có, dữ liệu mẫu và chức năng chưa có. Dẫn tên file. Không sửa code. Không coi mock UI là chức năng đã hoàn thành.

## 2. Hỏi trước khi đặc tả

> Đọc docs/01-project-brief.md. Hỏi tối đa 5 câu để chốt MVP. Phân biệt fact, assumption, decision. Đợi câu trả lời trước khi viết đặc tả. Không tự chọn backend hay thêm tính năng ngoài đề.

## 3. Viết spec sau khi thầy trả lời

> Dựa trên câu trả lời đã thống nhất, điền docs/04-spec-template.md vào file mới docs/spec-v1.md. Gắn ID cho stories/AC. Mỗi AC có Given/When/Then và tác động dữ liệu. Bao phủ thành công, dữ liệu sai, trùng giờ, liền kề, quyền hủy. Giữ điểm chưa chốt trong câu hỏi mở. Chưa sửa code ứng dụng.

## 4. Phản biện và trace

> Rà docs/spec-v1.md. Tìm mâu thuẫn giữa PRD, AC, UI, API, schema. Nối một luồng UI → API → data và planned tests. So sánh hai lựa chọn thiết kế, trade-off và lý do chọn. Kiểm tra quyền sở hữu và hai request đặt trùng đồng thời. Chưa triển khai.

Giảng viên duyệt spec trước slot 4; tài liệu do AI tạo chưa tự động là approved.

## 5. Lập kế hoạch — slot 4

> Đọc spec-v1 đã duyệt và code. Lập kế hoạch cho một vertical slice. Nêu công nghệ cần chốt, file đổi, API, persistence, xác thực và kiểm tra. Nêu quyền/công cụ ngoài cần dùng. Đợi tôi duyệt trước khi sửa.

## 6. Triển khai phần được duyệt

> Làm bước [số] đã duyệt. Tái sử dụng UI. Không mở rộng phạm vi. Chạy kiểm tra, báo diff, lệnh, kết quả thực tế và giới hạn. Chưa deploy. Nêu rõ nếu cần thêm quyền hoặc quyết định công nghệ.

## 7. Review và verify

> Review thay đổi theo AC [ID]. Kiểm tra UI/API/database, trùng giờ, liền kề, dữ liệu sai, quyền hủy trên server và dữ liệu sau thao tác bị từ chối. Retest sau sửa. Báo kết quả quan sát, phiên bản, bằng chứng, mục chưa chạy. Build xanh không đủ kết luận AC đạt.

## 8. Skill có thể tái sử dụng

> Từ quy trình kiểm tra đã chạy, đề xuất Skill verify-story. Nêu đầu vào story/AC/diff, steps, quyền tối thiểu, bằng chứng đầu ra, cách báo chưa kiểm tra. Sau khi duyệt, tạo theo định dạng công cụ AI đang dùng. Hướng dẫn hai thành viên chạy trên hai input/diff khác nhau, lưu input/output thật.

## 9. Plugin và MCP đọc

> Liệt kê Plugin/MCP thực sự có trong môi trường. Với công cụ [giảng viên duyệt], nêu nguồn/version/component/quyền/input/output. Dùng thành phần và lượt đọc tài liệu được phép, lưu bằng chứng đã loại bí mật. Nếu chưa sẵn sàng báo chưa làm, không tự cài hay giả lập kết quả.

## 10. Bàn giao

> Tổng hợp mvp-v1: AC → bằng chứng, code starter và phần nhóm làm, SHA/phiên bản, review của người, V1/V2 hoặc lý do giữ nguyên, retest, AI log và lỗi tồn. Phân biệt chạy trực tiếp, ảnh/video cũ và chưa verify. Không đánh dấu đạt khi thiếu bằng chứng.
