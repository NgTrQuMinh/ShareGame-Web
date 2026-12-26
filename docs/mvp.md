# PHẠM VI SẢN PHẨM: MVP VÀ MỞ RỘNG

## Giai đoạn 1: Bản khả dụng tối thiểu (MVP)
Các tính năng cốt lõi bắt buộc hoàn thành và triển khai lên môi trường thật trước:
1. **Quản lý & Hiển thị Game:** Đăng bài, sửa, ẩn game (Admin); xem danh sách phân trang, game nổi bật, chi tiết game theo slug (Khách).
2. **Quản lý Thể loại:** Xem danh sách thể loại; thêm, sửa, xóa thể loại (chặn xóa nếu đang có game).
3. **Tìm kiếm & Lọc:** Tìm kiếm gợi ý nhanh (`Ctrl+K` / `Cmd+K`) hỗ trợ tiếng Việt không dấu, lọc theo thể loại và sắp xếp.
4. **Tài khoản & Bảo mật:** Đăng ký, đăng nhập, đăng xuất (JWT lưu trong cookie `httpOnly`), xác thực email, quên mật khẩu, Google OAuth và bảo mật 2 lớp (TOTP) cho Admin.
5. **Tương tác cộng đồng:** Bình luận lồng tối đa 3 cấp (có giới hạn tốc độ gửi) và lưu game yêu thích (Bookmark đồng bộ giữa khách và tài khoản).
6. **Quản lý Phiên bản & Tải về:** Phân loại link tải (`base`, `update`, `translation`, `mod`) kèm mã SHA-256.
7. **Kiểm soát nội dung & Báo lỗi:** Người dùng báo cáo link chết, gửi yêu cầu gỡ nội dung (Takedown); Admin duyệt và xử lý phiếu.

*Vai trò `uploader`, `moderator`, duyệt bài và nhật ký thao tác thuộc Giai đoạn 2.*

## Giai đoạn 2: Tính năng Mở rộng (Làm sau khi MVP chạy ổn định)
1. **Kiểm tra cấu hình ("Can You Run It"):** Nhập dữ liệu phần cứng CPU/GPU và đối chiếu tự động với yêu cầu tối thiểu/đề nghị của từng game.
2. **Đánh giá & Xếp hạng:** Chấm điểm game (1 đánh giá/người), tính điểm trung bình, gợi ý game tương tự và bảng xếp hạng.
3. **Theo dõi & Thông báo:** Theo dõi game để nhận thông báo khi có bản cập nhật mới; gửi yêu cầu game mới và bình chọn.
4. **Phân quyền đa vai trò & Nhật ký:** Mở rộng vai trò (`user`, `uploader`, `moderator`, `admin`), lưu nhật ký thao tác (`AuditLog`) và thống kê.
5. **Tối ưu hiệu năng nâng cao:** Tích hợp Redis cache (nếu cần), giám sát lỗi Sentry, kiểm thử chịu tải k6 và tạo Sitemap.
