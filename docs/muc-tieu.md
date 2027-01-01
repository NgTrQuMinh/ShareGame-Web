# MỤC TIÊU DỰ ÁN: CỔNG CHIA SẺ GAME PC HỢP PHÁP

## 1. Bài toán cần giải quyết
Người chơi game PC gặp nhiều khó khăn khi tìm kiếm nguồn tải game hợp pháp, an toàn; khó đánh giá trước cấu hình máy tính cá nhân có đáp ứng được game hay không, và thường xuyên gặp tình trạng link tải bị hỏng hoặc thiếu bản cập nhật/Việt hóa đi kèm.

## 2. Nhóm người dùng chính
1. **Người chơi game PC (Khách & Thành viên):** Tìm kiếm, lọc game, xem cấu hình yêu cầu, tải game qua các nguồn hợp pháp, lưu danh sách yêu thích (Bookmark), bình luận và báo cáo link hỏng.
2. **Người đăng bài (Uploader):** Đăng tải thông tin game, cập nhật các phiên bản (base, update, translation, mod). *(Vai trò này thuộc Giai đoạn 2; MVP do Admin đăng bài.)*
3. **Quản trị viên (Admin / Moderator):** Kiểm duyệt nội dung, quản lý thể loại, xử lý phiếu báo lỗi link, xử lý yêu cầu gỡ nội dung. *(Moderator, duyệt bài và quản lý người dùng — khóa/mở, đổi vai trò — thuộc Giai đoạn 2; MVP do Admin đảm nhận các tính năng còn lại.)*

## 3. Chỉ số thành công (KPIs)
- **Độ ổn định hệ thống:** API phản hồi p95 dưới 300ms; chỉ số Core Web Vitals đạt LCP ≤ 2,5s và CLS ≤ 0,1.
- **Chất lượng dữ liệu:** 100% link tải công khai đều dùng giao thức HTTPS, có mã kiểm tra toàn vẹn SHA-256 (64 ký tự hex) và quy trình xử lý báo lỗi link chết rõ ràng.
- **Trải nghiệm tìm kiếm:** Người dùng tìm thấy game qua tên không dấu/có dấu hoặc lọc theo thể loại trong dưới 1 giây.

## 4. Nguyên tắc pháp lý & sản phẩm
- Chỉ chia sẻ thông tin và link tải **hợp pháp** (HTTPS + SHA-256); không lưu trữ, không phát tán file game lậu/crack/torrent.
- Có kênh tiếp nhận và xử lý yêu cầu gỡ nội dung vi phạm bản quyền (Takedown) công khai, minh bạch; Admin có thể ẩn game (`status: 'removed'`) khi cần.
- Ưu tiên trải nghiệm tiếng Việt (tìm kiếm không dấu), bảo mật tài khoản (cookie httpOnly, xác thực email, 2 lớp TOTP cho Admin) và khả năng truy cập bàn phím.

## 5. Cách đo & tài liệu liên quan
- p95 API: đo bằng log/k6 ở giai đoạn kiểm thử - tối ưu; LCP/CLS: đo bằng Lighthouse; tốc độ tìm kiếm: đo phản hồi `/api/games` và `/api/games/suggest`.
- Phạm vi tính năng: `docs/mvp.md`, `docs/tinh-nang.md`; Kiến trúc: `docs/kien-truc.md`; Luật dự án: `docs/AI_CONTEXT.md`.
