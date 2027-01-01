# TÀI LIỆU DỰ ÁN - SHAREGAMEWEB

Cổng chia sẻ game PC hợp pháp và cộng đồng (Node.js + Express 5 + MongoDB / React + Vite + TypeScript).

## Thứ tự đọc

1. [`AI_CONTEXT.md`](./AI_CONTEXT.md) — **Luật dự án, quy ước code, bảo mật, git, biến môi trường, quyết định đã chốt**. Đọc đầu tiên.
2. [`muc-tieu.md`](./muc-tieu.md) — Bài toán, người dùng, KPI, nguyên tắc pháp lý.
3. [`mvp.md`](./mvp.md) — Phạm vi MVP, tiêu chí hoàn thành, Giai đoạn 2 và non-goals.
4. [`tinh-nang.md`](./tinh-nang.md) — Bản đồ tính năng: mã việc, API, model, màn hình, ma trận phân quyền.
5. [`kien-truc.md`](./kien-truc.md) — Kiến trúc hệ thống: sơ đồ, cấu trúc thư mục, luồng xử lý, deployment.
6. [`database.md`](./database.md) — Collection, trường, ràng buộc, index, quan hệ, script dữ liệu.
7. [`api.md`](./api.md) — Hợp đồng API: request/response, lỗi, rate limit, bảng tổng hợp endpoint.
8. [`user-flow.md`](./user-flow.md) — Luồng người dùng (Mermaid).
9. [`wireframe.md`](./wireframe.md) — Màn hình, bố cục, trạng thái tải/trống/lỗi.
10. [`lo-trinh.xlsx`](./lo-trinh.xlsx) — Danh sách 67 việc, prompt cho AI, trạng thái và tiến độ.

## Quy tắc cập nhật tài liệu

- `docs/*.md` là nguồn chuẩn; các sheet tóm tắt trong `lo-trinh.xlsx` chỉ để tham khảo.
- Khi mâu thuẫn: quy ước theo `AI_CONTEXT.md` → nghiệp vụ theo `muc-tieu.md` / `mvp.md` / `tinh-nang.md` → dữ liệu theo `database.md` → API theo `api.md`.
- Thay đổi hành vi API/model/UI thì cập nhật tài liệu tương ứng trong cùng commit với mã việc.
- Xong mã việc thì cập nhật cột Trạng thái (`Chưa làm` → `Đang làm` → `Xong`) trong `lo-trinh.xlsx`.
- Không ghi mật khẩu, token, chuỗi kết nối hay khóa bí mật vào tài liệu.

## Trạng thái chốt trước khi code (2027-01-01)

- [x] Chốt luật dự án (`AI_CONTEXT.md`)
- [x] Bản đồ tính năng (`tinh-nang.md`)
- [x] Bản đồ kiến trúc (`kien-truc.md`)
- [x] Duyệt toàn bộ mục "ĐỀ XUẤT - chờ duyệt (G2.5)" vào `api.md` và `database.md`
- [x] Đồng bộ mục tiêu, phạm vi, luồng người dùng, wireframe
- [x] Chốt bổ sung: role khi đăng ký → 400; chặn Google cho Admin + liên kết tài khoản chưa xác thực; quản lý người dùng sang Giai đoạn 2; quyền user chưa xác thực + `reset-password` + `requireAuth` đọc DB; không quét virus ảnh; email Mailtrap (dev) / Brevo API (production); `tokenVersion`, Admin chưa bật TOTP bị giới hạn API; thứ tự `rateLimit → auth → validate`; `GOOGLE_CALLBACK_URL` dùng tên miền Vercel
- [ ] Bắt đầu code: G1.3 (repo, README gốc, `.gitignore`, thư mục `client/` + `server/`) → `0.BE1` ...
