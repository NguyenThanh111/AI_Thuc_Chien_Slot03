# Checklist slot 4

Starter chưa đạt các mục nghiệp vụ bên dưới. Dùng spec-v1 đã duyệt làm chuẩn. Status/API theo hợp đồng đã chốt.

| Tình huống | Kết quả dự kiến theo ví dụ RoomBook | Bằng chứng |
|---|---|---|
| Tạo lịch hợp lệ | Lưu đúng phòng/giờ/chủ sở hữu | UI, response, bản ghi |
| Reload | Đọc lại lịch đã lưu từ API | Network, UI |
| Lọc phòng/ngày | Không lẫn lịch khác | Input, danh sách |
| 09:00–10:00 và 09:30–10:30 cùng phòng | Từ chối, dữ liệu không đổi | Response xung đột, DB trước/sau |
| 09:00–10:00 và 10:00–11:00 | Cho phép nếu thỏa rule khác | Hai lịch |
| Trùng hoàn toàn / bao chứa | Từ chối | Response, DB |
| Khác phòng cùng giờ | Cho phép nếu thỏa rule khác | Hai phòng |
| Giờ bắt đầu >= kết thúc, thiếu dữ liệu | Server từ chối; UI giải thích | Request/response, UI |
| Hủy lịch của mình | Trạng thái đúng, reload vẫn đúng | DB, UI |
| Request trực tiếp hủy lịch người khác | Server từ chối, DB không đổi | Hai danh tính xác thực, response, DB |
| Hai request cùng lúc đặt cùng phòng/giờ | Không có hai lịch active chồng nhau | Hai response, DB cuối |
| Đặt lại khung đã hủy | Theo spec đã duyệt | Response, DB |

Không dùng userId do client tự khai làm bằng chứng xác thực. Không coi render lại mẫu hằng số là persistence. Kiểm tra múi giờ theo spec.

## Bằng chứng nhóm

- [ ] MVP và phiên bản/SHA; AC → bằng chứng.
- [ ] Starter có sẵn và phần nhóm làm.
- [ ] Human review/diff/PR, đóng góp từng người.
- [ ] V1/V2 hoặc lý do giữ V1, retest.
- [ ] Skill: hai người, hai input khác nhau, output thật.
- [ ] Plugin: nguồn/version/component/quyền/minh chứng dùng.
- [ ] MCP: lượt đọc được phép, quyền, input/output đã loại bí mật.
- [ ] AI log, lỗi tồn, hướng dẫn chạy, handoff.
- [ ] Mỗi người giải thích được một thay đổi và bằng chứng.

## Evidence index

| ID | AC/tool | Version | Input/thao tác | Mong đợi | Quan sát | Link/file bằng chứng | Trạng thái |
|---|---|---|---|---|---|---|---|
| … | … | … | … | … | … | … | Chưa chạy/đạt/chưa đạt |

Deploy/ops theo mốc tiếp theo; không tự đánh dấu đạt khi chưa chạy.
