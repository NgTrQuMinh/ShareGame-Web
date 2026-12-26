# PHÁC THẢO GIAO DIỆN & TRẠNG THÁI (WIREFRAME)

Quy chuẩn chung: Nền tối (`#0f172a` / `#111827`), màu nhấn cam đỏ (`#f97316` / `#ea580c`), hỗ trợ điều hướng bàn phím (`Tab`, `Esc`, phím mũi tên) và chuẩn khung hình Mobile (`375px`) lẫn Desktop (`1440px`).

## 1. Trang chủ (`HomePage`)

- **Desktop (`1440px`):**
  - `Header`: Logo, nút mở tìm kiếm nhanh (`Ctrl+K`), nút Yêu thích, nút Đăng nhập/Tài khoản.
  - `GenreBar`: Thanh thể loại cuộn ngang có nút mũi tên.
  - `FeaturedList`: Carousel/Banner game nổi bật (tối đa 10 game).
  - `Main Grid (30% / 70%)`: Cột trái (30%) là bộ lọc nhanh/game cập nhật mới; cột phải (70%) là lưới thẻ game (`GameCard` ảnh tỷ lệ cố định `16:9`) kèm phân trang.
- **Mobile (`375px`):** Lưới chuyển về **1 cột**, `GenreBar` vuốt ngang mượt, menu thu gọn.
- **Trạng thái bắt buộc:**
  - *Đang tải (Loading):* Hiển thị khung xương (`Skeleton`) giữ đúng kích thước thẻ để không nhảy bố cục (CLS ≤ 0,1).
  - *Trống (Empty):* Thông báo "Chưa có game nào phù hợp" kèm nút xóa bộ lọc.
  - *Lỗi (Error):* Khung báo lỗi kết nối kèm nút "Thử lại".

## 2. Trang Chi tiết Game (`GameDetailPage`)

- **Desktop (`1440px`):** Ảnh bìa lớn, tiêu đề, badge thể loại, nút Bookmark; bên dưới là hệ thống **5 Tabs** lưu trên URL (`?tab=overview|requirements|gallery|download|comments`):
  1. *Tổng quan:* Mô tả chi tiết & hướng dẫn cài đặt.
  2. *Cấu hình:* Bảng so sánh Tối thiểu & Đề nghị.
  3. *Thư viện ảnh:* Lưới ảnh thu nhỏ mở Lightbox toàn màn hình.
  4. *Tải về:* Gom nhóm theo `Base`, `Update`, `Translation`, `Mod`; mỗi link có nhãn trạng thái (Sống/Chết/Chưa rõ), mã SHA-256 và nút "Báo lỗi".
  5. *Bình luận:* Ô nhập bình luận và cây phản hồi tối đa 3 cấp.
- **Mobile (`375px`):** Ảnh bìa full-width, thanh 5 Tabs cho phép vuốt ngang, bảng cấu hình xếp dọc.
- **Trạng thái bắt buộc:**
  - *Đang tải:* Skeleton cho phần đầu trang và nội dung tab.
  - *Trống:* Hiển thị "Chưa có link tải" hoặc "Hãy là người đầu tiên bình luận" tùy từng tab.
  - *Lỗi / Sai Slug:* Hiển thị trang `404 - Không tìm thấy game` với nút quay về trang chủ.

## 3. Trang Đăng nhập (`LoginPage`)

- **Desktop (`1440px`) & Mobile (`375px`):** Form căn giữa màn hình (rộng tối đa `400px` trên desktop, `100%` padding `16px` trên mobile) gồm: Email, Mật khẩu, nút Đăng nhập, nút Đăng nhập bằng Google, liên kết Quên mật khẩu & Đăng ký.
- **Trạng thái bắt buộc:**
  - *Đang tải:* Vô hiệu hóa nút gửi và hiện spinner khi đang gọi API.
  - *Trống:* Validate ngay dưới từng ô input nếu bỏ trống hoặc sai định dạng email.
  - *Lỗi:* Hiện banner đỏ báo lỗi chung (ví dụ: "Email hoặc mật khẩu không chính xác").

## 4. Trang Quản trị (`Admin Dashboard`)

- **Desktop (`1440px`):** Sidebar trái cố định (Quản lý Game, Thể loại, Báo lỗi link, Yêu cầu gỡ bài, Nhật ký *(Giai đoạn 2)*) + Vùng nội dung bảng dữ liệu bên phải.
- **Mobile (`375px`):** Sidebar thu thành Drawer mở qua nút Hamburger; bảng dữ liệu cho phép cuộn ngang.
- **Trạng thái bắt buộc:**
  - *Đang tải:* Skeleton từng dòng của bảng dữ liệu.
  - *Trống:* Thông báo "Danh sách trống" kèm nút "Thêm mới".
  - *Lỗi:* Thông báo lỗi tải dữ liệu hoặc tự chuyển hướng về trang chủ nếu không đủ quyền (`403`).
