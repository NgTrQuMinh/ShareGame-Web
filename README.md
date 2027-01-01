# ShareGameWeb

Cổng chia sẻ game PC hợp pháp và cộng đồng: quản lý thông tin game, phiên bản và link tải HTTPS kèm mã kiểm tra SHA-256 (không lưu trữ file game).

## Công nghệ

- **Frontend (`client/`):** React, Vite, TypeScript (strict), Tailwind CSS, React Router, TanStack Query, React Hook Form, Zod.
- **Backend (`server/`):** Node.js, Express 5, TypeScript (strict), MongoDB, Mongoose, Zod, Pino, Bcrypt, JWT.
- **Dịch vụ:** MongoDB Atlas, Cloudinary, Google OAuth, Mailtrap (dev) / Brevo (production).
- **Triển khai:** Render (API) và Vercel (frontend).

## Cấu trúc thư mục

```text
ShareGameWeb/
├── client/   # Frontend React + Vite
├── server/   # Backend Express 5 + MongoDB
├── docs/     # Tài liệu dự án (nguồn chuẩn)
└── .gitignore
```

## Tài liệu

- [`docs/README.md`](docs/README.md) — mục lục tài liệu và trạng thái chốt
- [`docs/AI_CONTEXT.md`](docs/AI_CONTEXT.md) — quy ước, tech stack, quyết định
- [`docs/muc-tieu.md`](docs/muc-tieu.md) — mục tiêu, người dùng, KPI
- [`docs/mvp.md`](docs/mvp.md) — phạm vi MVP và Giai đoạn 2
- [`docs/tinh-nang.md`](docs/tinh-nang.md) — bản đồ tính năng, phân quyền
- [`docs/kien-truc.md`](docs/kien-truc.md) — kiến trúc hệ thống
- [`docs/database.md`](docs/database.md) — thiết kế dữ liệu
- [`docs/api.md`](docs/api.md) — hợp đồng API
- [`docs/user-flow.md`](docs/user-flow.md) — luồng người dùng
- [`docs/wireframe.md`](docs/wireframe.md) — mô tả màn hình
- [`docs/lo-trinh.xlsx`](docs/lo-trinh.xlsx) — lộ trình 67 mã việc

## Quy ước làm việc

- Làm trực tiếp trên nhánh `main`.
- Mỗi mã việc một commit: `<Mã việc> <mô tả ngắn>` (ví dụ `1.BE3 đăng nhập`).
- Không commit `.env` thật hoặc khóa bí mật; chỉ commit file mẫu `.env.example` khi có.
- Trước khi code, đọc `docs/AI_CONTEXT.md`; hoàn thành mã việc thì cập nhật trạng thái trong `docs/lo-trinh.xlsx`.

## Trạng thái

Đã hoàn tất tài liệu (`G1.1`, `G1.2`, `G2.1`–`G2.5`) và khởi tạo cấu trúc repo (`G1.3`). Bước tiếp theo: `0.BE1` (backend) và `0.FE1` (frontend).
