# LUỒNG NGƯỜI DÙNG CHÍNH (USER FLOWS)

## 1. Luồng Khách tìm và tải game

```mermaid
flowchart TD
    A[Trang chủ] --> B{Tìm kiếm / Lọc thể loại}
    B --> C[Trang kết quả / Danh sách game]
    C --> D[Trang chi tiết game]
    D --> E[Chuyển sang Tab Tải về]
    E --> F{Kiểm tra trạng thái link}
    F -->|Link sống| G[Mở link tải HTTPS & đối chiếu SHA-256]
    F -->|Link chết / Lỗi| H[Nhấn nút Báo lỗi link]
    H --> I[Gửi lý do báo lỗi]
    I -->|Hợp lệ| J[Khóa nút báo lỗi, tạo phiếu Pending]
    I -->|Gửi quá nhanh / Trùng| K[Hiển thị cảnh báo giới hạn]
```

## 2. Luồng Bình luận của thành viên

```mermaid
flowchart TD
    A[Trang chi tiết game] --> B{Đã đăng nhập?}
    B -->|Chưa| C[Chuyển tới Trang Đăng nhập]
    C -->|Thành công| A
    B -->|Rồi| D[Nhập nội dung bình luận / Trả lời]
    D --> E[Gửi bình luận]
    E -->|Hợp lệ & <= 5 lần/phút| F[Hiển thị bình luận mới ngay]
    E -->|Vượt quá 5 lần/phút| G[Trả về lỗi 429: Vui lòng chờ]
    E -->|Nội dung rỗng / Sai cấp| H[Trả về lỗi 400 kèm tên trường]
```

## 3. Luồng Admin đăng bài game mới

```mermaid
flowchart TD
    A[Trang Đăng nhập Admin] --> B[Nhập Email & Mật khẩu]
    B -->|Sai| C[Báo lỗi 401 chung]
    B -->|Đúng| D[Nhập mã xác thực 2 lớp TOTP]
    D -->|Sai| E[Từ chối truy cập]
    D -->|Đúng| F[Trang Quản trị Admin]
    F --> G[Mở Form thêm Game mới]
    G --> H[Điền thông tin, tải ảnh bìa, nhập cấu hình]
    H --> I[Lưu Game]
    I -->|Thiếu/Sai dữ liệu| J[Báo lỗi 400 chỉ rõ từng trường]
    I -->|Hợp lệ| K[Thêm các phiên bản & link tải]
    K --> L[Chuyển trạng thái sang Published]
```

## 4. Luồng Admin xử lý báo cáo link hỏng

```mermaid
flowchart TD
    A[Danh sách phiếu báo lỗi Pending] --> B[Admin kiểm tra thực tế link tải]
    B -->|Link hỏng thật| C[Cập nhật link mới hoặc đổi trạng thái link sang Dead]
    C --> D[Đổi trạng thái phiếu sang Resolved]
    B -->|Báo cáo sai / Link vẫn sống| E[Đổi trạng thái phiếu sang Rejected]
```
