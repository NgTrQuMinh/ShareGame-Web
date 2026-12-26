# MỤC TIÊU DỰ ÁN: CỔNG CHIA SẺ GAME PC HỢP PHÁP

## 1. Bài toán cần giải quyết
Người chơi game PC gặp nhiều khó khăn khi tìm kiếm nguồn tải game hợp pháp, an toàn; khó đánh giá trước cấu hình máy tính cá nhân có đáp ứng được game hay không, và thường xuyên gặp tình trạng link tải bị hỏng hoặc thiếu bản cập nhật/Việt hóa đi kèm.

## 2. Nhóm người dùng chính
1. **Người chơi game PC (Khách & Thành viên):** Tìm kiếm, lọc game, xem cấu hình yêu cầu, tải game qua các nguồn hợp pháp, lưu danh sách yêu thích (Bookmark), bình luận và báo cáo link hỏng.
2. **Người đăng bài (Uploader):** Đăng tải thông tin game, cập nhật các phiên bản (base, update, translation, mod). *(Vai trò này thuộc Giai đoạn 2; MVP do Admin đăng bài.)*
3. **Quản trị viên (Admin / Moderator):** Kiểm duyệt nội dung, quản lý thể loại, xử lý phiếu báo lỗi link, xử lý yêu cầu gỡ nội dung và quản lý người dùng.

## 3. Chỉ số thành công (KPIs)
- **Độ ổn định hệ thống:** API phản hồi p95 dưới 300ms; chỉ số Core Web Vitals đạt LCP ≤ 2,5s và CLS ≤ 0,1.
- **Chất lượng dữ liệu:** 100% link tải công khai đều dùng giao thức HTTPS, có mã kiểm tra toàn vẹn SHA-256 (64 ký tự hex) và quy trình xử lý báo lỗi link chết rõ ràng.
- **Trải nghiệm tìm kiếm:** Người dùng tìm thấy game qua tên không dấu/có dấu hoặc lọc theo thể loại trong dưới 1 giây.
