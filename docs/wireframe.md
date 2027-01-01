# PHÁC THẢO GIAO DIỆN & TRẠNG THÁI (WIREFRAME)

> Bản đồ route đầy đủ: `docs/kien-truc.md` mục 4. Tính năng & phân quyền: `docs/tinh-nang.md`. Luồng người dùng: `docs/user-flow.md`.

## Quy chuẩn chung

- **Màu:** nền tối `#0f172a` / `#111827`; màu nhấn cam đỏ `#f97316` / `#ea580c`; chữ sáng đủ tương phản; focus ring màu cam rõ ràng.
- **Khung hình:** Mobile `375px` và Desktop `1440px`; ảnh bìa/thẻ game giữ tỷ lệ cố định `16:9`.
- **Điều hướng bàn phím:** `Tab`, `Shift+Tab`, `Esc` (đóng modal/lightbox/drawer), phím mũi tên (tabs, carousel, lightbox); tabs dùng đúng vai trò ARIA (`tablist`, `tab`, `tabpanel`).
- **Trạng thái bắt buộc trên mọi trang có dữ liệu:**
  - *Đang tải (Loading):* hiển thị khung xương (`Skeleton`) giữ đúng kích thước phần tử để không nhảy bố cục (CLS ≤ 0,1).
  - *Trống (Empty):* thông điệp rõ ràng kèm hành động gợi ý.
  - *Lỗi (Error):* khung báo lỗi kết nối kèm nút **"Thử lại"**; lỗi 403 tự chuyển hướng về trang chủ hoặc hiện thông báo không đủ quyền.
- **Ảnh:** `loading="lazy"` cho ảnh dưới màn hình đầu; thumbnail thư viện tải chậm; luôn có kích thước cố định/placeholder.
- **Nội dung người dùng:** chỉ hiển thị dạng văn bản (không render HTML).
- **Header dùng chung:** Logo, nút mở tìm kiếm nhanh (`Ctrl+K` / `Cmd+K`), nút Yêu thích (kèm số lượng), nút Đăng nhập hoặc menu Tài khoản (Tên người dùng, Đăng xuất; nếu Admin có link vào Quản trị); nhắc xác thực email khi `isVerified: false`.
- **Footer dùng chung:** thông tin dự án, liên kết pháp lý (`/legal/terms`, `/legal/privacy`, `/legal/takedown`).

---

## 1. Trang chủ (`HomePage` - `/`)

- **Desktop (`1440px`):**
  - `Header`: Logo, nút mở tìm kiếm nhanh (`Ctrl+K`), nút Yêu thích, nút Đăng nhập/Tài khoản.
  - `GenreBar`: Thanh thể loại cuộn ngang có nút mũi tên, hỗ trợ Tab/mũi tên.
  - `FeaturedList`: Carousel/Banner game nổi bật (tối đa 10 game).
  - `Main Grid (30% / 70%)`: Cột trái (30%) là bộ lọc nhanh/game cập nhật mới; cột phải (70%) là lưới thẻ game (`GameCard` ảnh tỷ lệ cố định `16:9`, tiêu đề, badge thể loại, trạng thái yêu thích) kèm phân trang.
  - Trang chủ gọi `GET /api/health` để hiển thị trạng thái kết nối (khi tắt server báo lỗi + nút Thử lại).
- **Mobile (`375px`):** Lưới chuyển về **1 cột**, `GenreBar` vuốt ngang mượt, menu thu gọn.
- **Trạng thái bắt buộc:**
  - *Đang tải:* Skeleton thẻ game, banner, thanh thể loại.
  - *Trống:* "Chưa có game nào phù hợp" kèm nút xóa bộ lọc.
  - *Lỗi:* Khung báo lỗi kết nối kèm nút "Thử lại".

## 2. Trang Tìm kiếm / Kết quả (`SearchPage` - `/search`)

- **Desktop & Mobile:** ô tìm kiếm, bộ lọc thể loại (GenreBar hoặc select), sắp xếp (`newest` / `oldest` / `title_asc`), lưới `GameCard`, phân trang.
- Bộ lọc lưu trên URL: `?q&genre&sort&page`; đổi bộ lọc thì về trang 1; nút Back khôi phục đúng bộ lọc; dùng `placeholderData` khi đổi trang để không nhấp nháy.
- **Trạng thái:** Skeleton lưới; trống "Không tìm thấy game nào phù hợp" + nút xóa bộ lọc; lỗi + nút Thử lại.

## 3. Trang Chi tiết Game (`GameDetailPage` - `/games/:slug`)

- **Desktop (`1440px`):** Ảnh bìa lớn, tiêu đề, badge thể loại, nút Bookmark; bên dưới là hệ thống **5 Tabs** lưu trên URL (`?tab=overview|requirements|gallery|download|comments`):
  1. *Tổng quan (`overview`):* Mô tả chi tiết & hướng dẫn cài đặt.
  2. *Cấu hình (`requirements`):* Bảng so sánh Tối thiểu & Đề nghị (CPU, GPU, RAM, ổ cứng, OS).
  3. *Thư viện ảnh (`gallery`):* Lưới ảnh thu nhỏ mở Lightbox toàn màn hình (`yet-another-react-lightbox`), đóng bằng `Esc`, chuyển bằng mũi tên.
  4. *Tải về (`download`):* Gom nhóm theo `Base`, `Update`, `Translation`, `Mod`; mỗi link có nhãn trạng thái (Sống/Chết/Chưa rõ, có chữ + màu), mã SHA-256, dung lượng, nút mở link HTTPS và nút **"Báo lỗi"** (mở form nhập lý do, khóa sau khi gửi thành công; trùng pending báo 409; quá nhanh báo 429).
  5. *Bình luận (`comments`):* Ô nhập bình luận và cây phản hồi tối đa 3 cấp; phân trang bình luận gốc; nút Trả lời / Sửa / Xóa theo quyền; hiển thị lỗi 400/429 rõ ràng.
- **Mobile (`375px`):** Ảnh bìa full-width, thanh 5 Tabs cho phép vuốt ngang, bảng cấu hình xếp dọc.
- **Trạng thái bắt buộc:**
  - *Đang tải:* Skeleton cho phần đầu trang và nội dung tab.
  - *Trống:* "Chưa có link tải" (tab Tải về) hoặc "Hãy là người đầu tiên bình luận" (tab Bình luận) hoặc "Chưa có ảnh" (tab Thư viện).
  - *Lỗi / Sai Slug:* Hiển thị trang `404 - Không tìm thấy game` với nút quay về trang chủ.

## 4. Tìm kiếm nhanh (`CommandPalette`)

- Mở bằng `Ctrl+K` (Windows/Linux) hoặc `Cmd+K` (macOS), đóng bằng `Esc`; dùng `cmdk`.
- Ô nhập có debounce 300ms, gọi `GET /api/games/suggest?q=`, hiển thị ảnh bìa + tên game; **tắt lọc phía client của `cmdk`** để không hiện kết quả cũ khi gõ nhanh; chọn bằng chuột hoặc phím mũi tên + `Enter` → chuyển tới `/games/:slug`.
- Trạng thái: đang tải (spinner nhỏ), trống ("Không có gợi ý"), lỗi (thông báo ngắn trong palette).

## 5. Các trang xác thực

### 5.1. Trang Đăng nhập (`LoginPage` - `/login`)

- **Desktop (`1440px`) & Mobile (`375px`):** Form căn giữa màn hình (rộng tối đa `400px` trên desktop, `100%` padding `16px` trên mobile) gồm: Email, Mật khẩu, nút Đăng nhập, nút Đăng nhập bằng Google, liên kết Quên mật khẩu & Đăng ký.
- **Trạng thái bắt buộc:**
  - *Đang tải:* Vô hiệu hóa nút gửi và hiện spinner khi đang gọi API.
  - *Trống:* Validate ngay dưới từng ô input nếu bỏ trống hoặc sai định dạng email.
  - *Lỗi:* Hiện banner đỏ báo lỗi chung (ví dụ: "Email hoặc mật khẩu không đúng"); nếu URL có `?error=google` thì báo đăng nhập Google thất bại (bao gồm trường hợp tài khoản Admin bị chặn dùng Google OAuth).
  - *Admin chưa bật TOTP:* đăng nhập thành công (cookie `token`, `totpEnabled: false`) thì chuyển ngay tới `/admin/security` để thiết lập TOTP; các màn Admin khác bị chặn cho tới khi bật xong.

### 5.2. Trang nhập mã 2 lớp (`TotpPage` - `/login/2fa`)

- Ô nhập mã 6 số, nút Xác nhận, liên kết quay lại Đăng nhập; chỉ dùng được khi có cookie `totpToken` (Admin đã bật TOTP).
- Trạng thái: đang xác minh (disable + spinner), lỗi mã sai (400) / phiên hết hạn (401 → về `/login`), quá giới hạn (429).

### 5.3. Trang Đăng ký (`RegisterPage` - `/register`)

- Form: username, email, password, xác nhận mật khẩu; nút Đăng ký; nút Đăng nhập bằng Google; liên kết Đăng nhập.
- Validate RHF + Zod; lỗi 400 hiển thị theo trường; 409 báo email/tên đăng nhập đã dùng; 429 báo thử lại sau; thành công chuyển tới trang thông báo kiểm tra email (người dùng vẫn có thể đăng nhập ngay và dùng đủ quyền `user`, Header nhắc xác thực).

### 5.4. Trang xác thực email (`VerifyEmailPage` - `/verify-email?token=...`)

- Tự gọi `POST /api/auth/verify-email` khi có `token`; hiển thị đang xác thực / thành công (nút về trang chủ & đăng nhập) / lỗi liên kết hết hạn (có nút gửi lại email khi đã đăng nhập).

### 5.5. Quên & Đặt lại mật khẩu (`ForgotPasswordPage` - `/forgot-password`, `ResetPasswordPage` - `/reset-password?token=...`)

- Quên: ô email, nút gửi; luôn báo "Nếu email tồn tại, bạn sẽ nhận được hướng dẫn đặt lại mật khẩu" (không lộ email có tồn tại).
- Đặt lại: ô mật khẩu mới + xác nhận; lỗi token hết hạn/sai hiển thị rõ kèm liên kết gửi lại.

## 6. Trang Yêu thích (`BookmarksPage` - `/bookmarks`)

- Lưới `GameCard` các game đã lưu (khách lấy từ localStorage; thành viên lấy từ `GET /api/bookmarks`).
- Trạng thái: Skeleton; trống "Bạn chưa lưu game yêu thích nào" + nút về trang chủ; lỗi + nút Thử lại.
- Hành động bỏ yêu thích có optimistic update, hoàn lại khi lỗi.

## 7. Trang pháp lý (`/legal/*`)

- `TakedownPage` (`/legal/takedown`): form gồm `claimantName`, `claimantEmail`, `gameId` (tùy chọn), `reason`, `evidenceUrl` (tùy chọn), nút Gửi; thông báo thành công 201; lỗi 400 theo trường; 429 báo chờ.
- `TermsPage` (`/legal/terms`), `PrivacyPage` (`/legal/privacy`): khung nội dung trang tĩnh dễ đọc, có mục lục; nội dung sẽ được cập nhật đầy đủ ở việc 9.FE1.

## 8. Trang Quản trị (`Admin Dashboard` - `/admin/*`)

- **Desktop (`1440px`):** Sidebar trái cố định gồm: **Quản lý Game** (`/admin/games`), **Thể loại** (`/admin/genres`), **Báo lỗi link** (`/admin/reports`), **Yêu cầu gỡ bài** (`/admin/takedowns`), **Bảo mật 2 lớp** (`/admin/security`), mục **Quản lý người dùng** *(Giai đoạn 2)*, mục **Nhật ký** *(Giai đoạn 2)* + Vùng nội dung bảng dữ liệu bên phải.
- **Admin chưa bật TOTP (`totpEnabled: false`):** `ProtectedRoute` chuyển hướng về `/admin/security`; sidebar chỉ mở mục Bảo mật 2 lớp + Đăng xuất; gọi API khác trả `403`.
- **Mobile (`375px`):** Sidebar thu thành Drawer mở qua nút Hamburger; bảng dữ liệu cho phép cuộn ngang.
- **Trạng thái bắt buộc:**
  - *Đang tải:* Skeleton từng dòng của bảng dữ liệu.
  - *Trống:* Thông báo "Danh sách trống" kèm nút "Thêm mới" (với màn hình quản lý).
  - *Lỗi:* Thông báo lỗi tải dữ liệu hoặc tự chuyển hướng về trang chủ nếu không đủ quyền (`403`).

**Các màn hình con:**

| Màn hình | Nội dung chính |
|---|---|
| `admin/GameList` (`/admin/games`) | Bảng game mọi trạng thái (tiêu đề, thể loại, trạng thái, nổi bật, cập nhật), lọc status, tìm kiếm, nút Thêm mới / Sửa / Ẩn / xem Phiên bản; xác nhận trước khi ẩn |
| `admin/GameForm` (`/admin/games/new`, `/admin/games/:id/edit`) | Form game (title, slug, cover upload, screenshots upload, genres, description, installGuide, requirements minimum/recommended, license, isFeatured, status); upload chỉ nhận JPG/PNG/WebP ≤ 5MB, kiểm tra ảnh (không quét virus); validate Zod; `invalidateQueries` sau khi lưu |
| `admin/Releases` (`/admin/games/:id/releases`) | Danh sách phiên bản theo loại; thêm/sửa/xóa phiên bản; quản lý link (provider, url https, sizeBytes, sha256, status alive/dead/unknown) |
| `admin/Genres` (`/admin/genres`) | Danh sách thể loại; thêm/sửa tên (slug tự sinh); xóa có xác nhận, lỗi 409 khi thể loại đang được dùng |
| `admin/Reports` (`/admin/reports`) | Danh sách phiếu báo lỗi (lọc status), xem release/link, chuyển `resolved` / `rejected`; nhắc cập nhật trạng thái link ở Releases |
| `admin/Takedowns` (`/admin/takedowns`) | Danh sách yêu cầu gỡ nội dung, xem chi tiết, chuyển `resolved` / `rejected`, liên kết tới game để ẩn nếu cần |
| `admin/Security` (`/admin/security`) | Gọi `totp/setup` hiển thị `otpauthUrl` (QR hoặc link), nhập mã 6 số để `totp/enable`; trạng thái đang bật/chưa bật; bắt buộc với Admin chưa bật TOTP trước khi dùng màn Admin khác |

## 9. Trang 404 (`NotFoundPage` - `*`)

- Tiêu đề "404 - Không tìm thấy trang", mô tả ngắn, nút quay về trang chủ; dùng chung cho sai slug game và đường dẫn lạ.
