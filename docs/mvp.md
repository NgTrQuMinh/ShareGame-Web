# PHẠM VI SẢN PHẨM: MVP VÀ MỞ RỘNG

> Phân loại tính năng chi tiết (mã việc, API, model, màn hình): `docs/tinh-nang.md`.
> Nguyên tắc: mỗi tính năng chỉ thuộc **một nhóm** (MVP hoặc Mở rộng); hoàn thành và triển khai MVP lên môi trường thật trước khi làm Mở rộng.

## Giai đoạn 1: Bản khả dụng tối thiểu (MVP)

Các tính năng cốt lõi bắt buộc hoàn thành và triển khai lên môi trường thật trước:

1. **Quản lý & Hiển thị Game:** Admin đăng bài, sửa, ẩn game (`status: 'removed'`); xem danh sách phân trang, game nổi bật, chi tiết game theo slug (Khách); Admin xem được game mọi trạng thái qua `/api/admin/games`.
2. **Quản lý Thể loại:** Xem danh sách thể loại; thêm, sửa, xóa thể loại (chặn xóa bằng `409` nếu đang có game khác `removed`); server tự sinh slug.
3. **Tìm kiếm & Lọc:** Tìm kiếm gợi ý nhanh (`Ctrl+K` / `Cmd+K`) hỗ trợ tiếng Việt không dấu, lọc theo thể loại, sắp xếp (`newest`, `oldest`, `title_asc`), bộ lọc trên URL.
4. **Tài khoản & Bảo mật:** Đăng ký (gửi kèm `role` bị `400`), đăng nhập, đăng xuất (JWT lưu trong cookie `httpOnly`, `requireAuth` đọc user từ DB + `tokenVersion`), xác thực email, quên/đặt lại mật khẩu (`reset-password` đặt `isVerified: true`, tăng `tokenVersion`), Google OAuth (chặn Admin; liên kết tài khoản cùng email chưa xác thực thì xóa `passwordHash`, đặt `isVerified: true`) và bảo mật 2 lớp (TOTP) cho Admin (Admin chưa bật TOTP chỉ được gọi `me`, `logout`, `totp/setup`, `totp/enable`). Người dùng chưa xác thực email vẫn đăng nhập được và có đủ quyền `user` (FE nhắc xác thực).
5. **Tương tác cộng đồng:** Bình luận lồng tối đa 3 cấp (giới hạn 5 lần/phút/người dùng, xóa = ẩn mềm) và lưu game yêu thích (Bookmark: khách dùng localStorage, đăng nhập đồng bộ server qua `/api/bookmarks/merge`).
6. **Quản lý Phiên bản & Tải về:** Phân loại link tải (`base`, `update`, `translation`, `mod`) kèm mã SHA-256, chỉ nhận HTTPS; nhãn trạng thái link (Sống/Chết/Chưa rõ).
7. **Kiểm soát nội dung & Báo lỗi:** Người dùng báo cáo link chết, gửi yêu cầu gỡ nội dung (Takedown); Admin xử lý phiếu và yêu cầu gỡ; trang pháp lý khung.
8. **Hạ tầng & Chất lượng:** `GET /api/health`, bảo mật (helmet, CORS/Origin, sanitizeFilter, rate limit, pino ẩn cookie), email (dev Mailtrap SMTP, production Brevo API HTTPS bằng `fetch`; gửi lỗi chỉ log, không hủy token cũ), kiểm thử (Vitest, Supertest, Playwright, test thủ công), triển khai Render + Vercel, tài liệu vận hành.

*Vai trò `uploader`, `moderator`, duyệt bài (`pending`/`rejected`) và nhật ký thao tác (`AuditLog`) thuộc Giai đoạn 2.*
*MVP chỉ dùng 2 vai trò thực tế: `user` và `admin` (model vẫn khai báo enum đủ 4 vai trò để mở rộng sau).*

### Tiêu chí hoàn thành MVP

- [ ] Toàn bộ **55/55 mã việc MVP** trong `docs/lo-trinh.xlsx` ở trạng thái `Xong`.
- [ ] `npm run lint` và `npm run build` không lỗi ở cả `client/` và `server/`.
- [ ] Test unit + integration (Supertest trên DB test riêng) + E2E luồng chính chạy lại nhiều lần vẫn đạt; bảng test thủ công `docs/test-thu-cong.md` (tạo ở việc T.1) đã điền kết quả.
- [ ] Triển khai thật: FE Vercel, API Render, MongoDB Atlas; `GET /api/health` trả `{ data: { status: "ok" } }`; rate limit nhận đúng IP sau proxy.
- [ ] Đạt KPI trong `docs/muc-tieu.md` (p95 < 300ms, LCP ≤ 2,5s, CLS ≤ 0,1, tìm kiếm < 1 giây).
- [ ] Không có secret trong mã nguồn/commit; `.env.example` đầy đủ tên biến, không có giá trị thật.

## Giai đoạn 2: Tính năng Mở rộng (làm sau khi MVP chạy ổn định)

1. **Kiểm tra cấu hình ("Can You Run It"):** Nhập dữ liệu phần cứng CPU/GPU/RAM và đối chiếu tự động với yêu cầu tối thiểu/đề nghị của từng game; kết quả từng phần được ghi rõ là ước tính.
2. **Đánh giá & Xếp hạng:** Chấm điểm game (1 đánh giá/người), tính điểm trung bình, gợi ý game tương tự và bảng xếp hạng.
3. **Theo dõi & Thông báo:** Theo dõi game để nhận thông báo khi có bản cập nhật mới; gửi yêu cầu game mới và bình chọn.
4. **Phân quyền đa vai trò, Quản lý người dùng & Nhật ký:** Mở rộng vai trò (`user`, `uploader`, `moderator`, `admin`), duyệt bài, quản lý người dùng (xem/khóa/mở/đổi vai trò), lưu nhật ký thao tác (`AuditLog`) và thống kê.
5. **Tối ưu hiệu năng nâng cao:** Đo trước khi tối ưu; tích hợp Redis cache (nếu cần), giám sát lỗi Sentry, CI, kiểm thử chịu tải k6 và tạo Sitemap.

## Không thuộc phạm vi dự án

- Không lưu trữ/upload file game, crack, torrent hay nội dung vi phạm bản quyền; chỉ quản lý metadata và link tải hợp pháp HTTPS + SHA-256.
- Không quét virus/malware trong MVP (kể cả ảnh upload); chỉ kiểm tra ảnh bằng MIME + magic bytes + dung lượng; không thêm `sharp`.
- Không làm quản lý người dùng (khóa/mở, đổi vai trò) trong MVP — thuộc Giai đoạn 2.
- Không thanh toán, chat realtime, ứng dụng mobile native, đa ngôn ngữ giao diện.
- Không thêm thư viện ngoài danh sách đã duyệt ở `docs/AI_CONTEXT.md` khi chưa hỏi.
