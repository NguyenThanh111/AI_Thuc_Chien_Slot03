# RoomBook — starter cho slot 3 & 4

React + TypeScript + Vite. Điểm xuất phát tương tự sinh viên: có web giới thiệu ý tưởng và lịch minh họa; chưa có backend/database/nghiệp vụ đặt phòng.

## Chạy trên máy

```powershell
cd D:\FPT\project\project_demo_slot_3_4
npm install
npm run dev
```

Mở URL Local do Vite in ra. Dùng Node đáp ứng engines của Vite trong node_modules/vite/package.json. Đã có package-lock.json để tái lập dependencies bằng npm ci.

- npm run build: kiểm tra TypeScript, tạo dist.
- npm run lint: kiểm tra mã nguồn.
- npm run preview: xem bản build.

## Đã có / chưa có

Đã có: tổng quan, 6 chức năng dự kiến, lịch mẫu 02/12/2026 với 3 phòng và bộ lọc, lộ trình và 5 prompt sao chép, giao diện mobile.

Chưa có: đăng nhập, API, database, tạo/hủy lịch, chống trùng, kiểm tra quyền, lưu dữ liệu thật, Skill/Plugin/MCP, CI/CD và hosting. Lịch mẫu xuất hiện sau reload vì là hằng số trong code; đây không phải bằng chứng persistence.

Nút đặt phòng chỉ giải thích phạm vi bài thực hành. Không cần tài khoản/key/biến môi trường. Font tải từ Google Fonts, có font hệ thống dự phòng.

## Học liệu

1. [Project brief](docs/01-project-brief.md)
2. [Kịch bản giảng viên](docs/02-teaching-guide.md)
3. [Prompt từng chặng](docs/03-prompt-playbook.md)
4. [Mẫu đặc tả slot 3](docs/04-spec-template.md)
5. [Checklist slot 4](docs/05-verification-checklist.md)

## Cấu trúc

- src/App.tsx: giao diện và tương tác minh họa.
- src/data.ts: phòng, lịch mẫu, chức năng và prompt.
- src/App.css: bố cục, responsive, minh họa bằng CSS.
- src/index.css: kiểu chung.
- docs/: học liệu; mẫu đặc tả để trống cho lớp làm.

Giữ một bản starter trước khi demo. Bản này chưa là đáp án slot 4. Công nghệ backend/database/xác thực sẽ được giảng viên chốt khi triển khai.
