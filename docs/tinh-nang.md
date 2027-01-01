# BẢN ĐỒ TÍNH NĂNG (FEATURE MAP)

> Tra cứu nhanh: tính năng nào thuộc MVP hay Giai đoạn 2, mã việc nào, API/model/trang nào phụ trách.
> Mã việc và trạng thái chi tiết: `docs/lo-trinh.xlsx`. Hợp đồng API: `docs/api.md`. Kiến trúc: `docs/kien-truc.md`.
> Nguyên tắc: mỗi tính năng chỉ thuộc **một nhóm** (MVP hoặc Mở rộng); làm xong MVP và đưa lên mạng rồi mới làm Mở rộng.

## 1. Cây tính năng MVP (Giai đoạn 1)

| Nhóm | Tính năng | Mã việc | API chính | Model | Màn hình / FE |
|---|---|---|---|---|---|
| **A. Khung & hạ tầng** | Dựng server: env, kết nối DB, health, xử lý lỗi, bảo mật | 0.BE1, 0.BE2, 7.BE1 | `GET /api/health` | — | — |
| | Dựng client: Vite, Tailwind, Router, QueryClient, Layout, http chung | 0.FE1, 0.FE2 | `GET /api/health` | — | `Layout`, `Header`, `Footer`, `HomePage` |
| | Chất lượng code: ESLint, Prettier | 0.BE3 | — | — | Toàn bộ `client/`, `server/` |
| | Kiểm thử, tài liệu vận hành, triển khai | 7.BE2, T.1, 7.BE3, 7.FE1, 7.FE2, O.1 | — | — | Toàn bộ |
| **B. Game & Thể loại** | Danh sách game phân trang (public, chỉ `published`) | 1.BE5, 2.BE2, 3.BE3 | `GET /api/games` | `Game`, `Genre` | `HomePage`, `SearchPage`, `GameCard` |
| | Game nổi bật (tối đa 10) | 2.BE2 | `GET /api/games/featured` | `Game` | `FeaturedList` |
| | Chi tiết game theo slug + 5 tab | 1.BE5, 1.FE2, 2.FE3 | `GET /api/games/:slug` | `Game` | `GameDetailPage` (`?tab=`) |
| | Thư viện ảnh + Lightbox | 2.FE4 | (dữ liệu trong chi tiết game) | `Game.screenshots` | `Gallery` |
| | Admin xem mọi trạng thái / tạo / sửa / ẩn game | 1.BE5, 1.BE1, 1.FE4 | `GET /api/admin/games`, `GET /api/admin/games/:id`, `POST /api/games`, `PATCH /api/games/:id`, `DELETE /api/games/:id` | `Game` | `admin/GameList`, `admin/GameForm` |
| | Upload ảnh bìa / screenshot (Admin) | 2.BE1 | `POST /api/uploads` | — (Cloudinary) | `admin/GameForm` |
| | Quản lý thể loại (xem công khai; thêm/sửa/xóa Admin) | 1.BE6 | `GET/POST/PATCH/DELETE /api/genres` | `Genre` | `GenreBar`, `admin/Genres` |
| **C. Tìm kiếm & Lọc** | Chuẩn hóa tiếng Việt không dấu + `titleSearch` | 3.BE1 | (nội bộ model) | `Game.titleSearch` | — |
| | Gợi ý nhanh (tối đa 8) | 3.BE2 | `GET /api/games/suggest?q` | `Game` | `CommandPalette` (`Ctrl+K`/`Cmd+K`) |
| | Lọc `q`, `genre`, `sort` + phân trang | 3.BE3 | `GET /api/games` | `Game`, `Genre` | `SearchPage` (bộ lọc trên URL) |
| | Tìm kiếm nhanh toàn trang | 3.FE1 | `GET /api/games/suggest` | — | `CommandPalette`, `useDebounce` |
| **D. Tài khoản & Bảo mật** | Đăng ký (gửi kèm `role` → `400`) + rate limit | 4.BE1 | `POST /api/auth/register` | `User` | `RegisterPage`, `features/auth` |
| | Đăng nhập, đăng xuất, `me` (cookie httpOnly; `requireAuth` đọc user từ DB + `tokenVersion`) | 1.BE3, 1.FE3 | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | `User` | `LoginPage`, `useAuth`, `ProtectedRoute` |
| | Xác thực email, gửi lại email (gửi mail lỗi chỉ log, không hủy token cũ) | 8.BE3, 8.FE3 | `POST /api/auth/verify-email`, `POST /api/auth/resend-verification` | `AuthToken`, `User` | `VerifyEmailPage` |
| | Quên mật khẩu, đặt lại mật khẩu (đặt `isVerified: true`, tăng `tokenVersion`) | 8.BE3, 8.FE3 | `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` | `AuthToken`, `User` | `ForgotPasswordPage`, `ResetPasswordPage` |
| | Đăng nhập Google OAuth (chặn Admin; liên kết tài khoản chưa xác thực thì xóa `passwordHash`, `isVerified: true`) | 8.BE3, 8.FE3 | `GET /api/auth/google`, `GET /api/auth/google/callback` | `User.googleId` | Nút Google ở `LoginPage`/`RegisterPage` |
| | Bảo mật 2 lớp TOTP cho Admin (Admin chưa bật TOTP chỉ gọi được `me`, `logout`, `totp/setup`, `totp/enable`) | 9.BE2, 9.FE1 | `POST /api/auth/totp/setup`, `POST /api/auth/totp/enable`, `POST /api/auth/totp/verify` | `User.totpSecret`, `User.totpPendingSecret`, `User.tokenVersion` | `TotpPage`, `admin/Security` |
| **E. Bình luận** | Cây bình luận lồng tối đa 3 cấp, phân trang gốc | 4.BE2, 4.FE1 | `GET /api/games/:id/comments`, `POST /api/games/:id/comments` | `Comment` | Tab Bình luận |
| | Sửa của mình, xóa/ẩn (chủ hoặc Admin), rate 5/phút | 4.BE2, 4.FE1 | `PATCH /api/comments/:id`, `DELETE /api/comments/:id` | `Comment` | Tab Bình luận |
| **F. Bookmark** | Lưu game yêu thích đồng bộ khách ↔ tài khoản | 4.BE3, 4.FE2 | `GET /api/bookmarks`, `PUT/DELETE /api/bookmarks/:gameId`, `POST /api/bookmarks/merge` | `Bookmark` | Nút Bookmark, `BookmarksPage`, `features/bookmarks` |
| **G. Phiên bản & Tải về** | CRUD phiên bản (base, update, translation, mod), link HTTPS + SHA-256 | 5.BE1, 5.FE2 | `GET/POST /api/games/:id/releases`, `PATCH/DELETE /api/releases/:id` | `Release` | `admin/Releases`, `DownloadTab` |
| | Hiển thị link theo nhóm, nhãn trạng thái, nút báo lỗi | 5.FE1 | `GET /api/games/:id/releases` | `Release.links` | `DownloadTab` |
| **H. Kiểm soát nội dung** | Báo lỗi link (public, rate limit, chống trùng) | 5.BE2, 5.FE1 | `POST /api/reports` | `LinkReport` | Nút "Báo lỗi" ở `DownloadTab` |
| | Admin xử lý phiếu báo lỗi | 5.BE2, 5.FE2 | `GET /api/reports`, `PATCH /api/reports/:id` | `LinkReport` | `admin/Reports` |
| | Gửi & xử lý yêu cầu gỡ nội dung (Takedown) + trang pháp lý | 9.BE3, 9.FE1 | `POST /api/takedowns`, `GET /api/takedowns`, `PATCH /api/takedowns/:id` | `Takedown` | `TakedownPage`, `admin/Takedowns`, `TermsPage`, `PrivacyPage` |

**Kiểm tra phủ mã việc MVP:** 55/55 mã việc xuất hiện trong bảng trên (đối chiếu cột "Mã việc" với `lo-trinh.xlsx` sheet `Cong viec`).

> **Tài khoản chưa xác thực email (`isVerified: false`)** vẫn đăng nhập được và có đầy đủ quyền của `user` (bình luận/sửa/xóa bình luận của mình, bookmark, merge). `isVerified` chỉ dùng để FE hiển thị nhắc xác thực + nút gửi lại email, không dùng để chặn quyền trong MVP.

## 2. Cây tính năng Mở rộng (Giai đoạn 2)

> Chưa triển khai trong MVP. Chi tiết API/model sẽ được chốt bổ sung khi bắt đầu từng nhóm; các mã việc đã có trong `lo-trinh.xlsx`.

| Nhóm | Tính năng | Mã việc | Ghi chú |
|---|---|---|---|
| **I. Kiểm tra cấu hình** | Nhập CPU/GPU/RAM, đối chiếu yêu cầu game | 6.BE1, 6.BE2, 6.BE3, 6.FE1 | `Hardware`, `services/compatibility.ts`, `GET /api/hardware`, `POST /api/games/:id/check`; kết quả từng phần `smooth` \| `minimum` \| `insufficient` \| `unknown`, ghi rõ là ước tính |
| **J. Đánh giá & Xếp hạng** | 1 đánh giá/người, điểm trung bình, game tương tự, bảng xếp hạng | 8.BE1, 8.FE1 | `Review`, `features/reviews`, hồ sơ, thư viện, xếp hạng |
| **K. Theo dõi & Thông báo** | Theo dõi game, thông báo bản mới, yêu cầu & bình chọn game | 8.BE2, 8.FE2 | `Follow`, `Notification`, `GameRequest`, chuông thông báo |
| **L. Phân quyền mở rộng, Quản lý người dùng & Nhật ký** | Vai trò `uploader`, `moderator`, duyệt bài, **quản lý người dùng (xem/khóa/mở/đổi vai trò)**, `AuditLog`, thống kê | 9.BE1, 9.FE2 | Uploader đăng bài, Moderator duyệt, Admin quản trị; menu theo vai trò; chưa có API/model quản lý người dùng trong MVP (chốt khi làm 9.BE1) |
| **M. Hiệu năng nâng cao** | Đo trước, tối ưu Redis (nếu cần), Sentry, CI, k6, sitemap, Lighthouse | 10.BE1, 10.FE1 | Mục tiêu p95 < 300ms, LCP ≤ 2,5s, CLS ≤ 0,1 |

## 3. Ma trận phân quyền

Ký hiệu: ✓ = được phép; ✗ = không được phép; **GĐ2** = chỉ mở ở Giai đoạn 2 (MVP chưa có vai trò này).

### 3.1. Ma trận MVP (chỉ `user` và `admin`)

| Hành động | Khách | User (kể cả chưa xác thực email) | Admin |
|---|---|---|---|
| Xem game `published`, tìm/lọc/gợi ý, chi tiết + 5 tab | ✓ | ✓ | ✓ |
| Xem link tải (mở link HTTPS ngoài) | ✓ | ✓ | ✓ |
| Gửi báo cáo link lỗi (`POST /api/reports`) | ✓ | ✓ | ✓ |
| Gửi yêu cầu gỡ nội dung (`POST /api/takedowns`) | ✓ | ✓ | ✓ |
| Bookmark | ✓ (localStorage) | ✓ (server) | ✓ |
| Bình luận / sửa / xóa bình luận của mình | ✗ | ✓ | ✓ |
| Ẩn bình luận của người khác (`DELETE /api/comments/:id`) | ✗ | ✗ | ✓ |
| Upload ảnh (`POST /api/uploads`) | ✗ | ✗ | ✓ |
| Xem game mọi trạng thái (`/api/admin/games`) | ✗ | ✗ | ✓ |
| Tạo / sửa / ẩn game | ✗ | ✗ | ✓ |
| Thêm / sửa / xóa thể loại | ✗ | ✗ | ✓ |
| Thêm / sửa / xóa phiên bản & link tải | ✗ | ✗ | ✓ |
| Xem & xử lý phiếu báo lỗi link | ✗ | ✗ | ✓ |
| Xem & xử lý takedown | ✗ | ✗ | ✓ |
| Thiết lập / bật TOTP 2 lớp | ✗ | ✗ | ✓ |
| Gọi API khác khi Admin **chưa bật TOTP** (trừ `me`, `logout`, `totp/setup`, `totp/enable`) | ✗ | — | ✗ (`403`) |
| Đăng ký tài khoản với vai trò tự chọn | ✗ (gửi kèm `role` → `400`; server luôn gán `user`) | — | — |
| Xếp hạng / đánh giá game | ✗ | GĐ2 | GĐ2 |
| Theo dõi game / nhận thông báo / yêu cầu game | ✗ | GĐ2 | GĐ2 |
| Quản lý người dùng (khóa/mở, đổi vai trò) | ✗ | ✗ | GĐ2 |
| Xem nhật ký thao tác (`AuditLog`) | ✗ | ✗ | GĐ2 |

### 3.2. Vai trò dự kiến Giai đoạn 2 (chưa triển khai)

- `uploader`: đăng bài, cập nhật phiên bản/link tải (chi tiết chốt ở `9.BE1`).
- `moderator`: kiểm duyệt nội dung, duyệt bài, xử lý báo lỗi/takedown (chi tiết chốt ở `9.BE1`).
- `admin`: giữ toàn quyền MVP + quản lý người dùng/vai trò, nhật ký thao tác.

> **Lưu ý MVP:** model vẫn khai báo enum đủ `['user', 'uploader', 'moderator', 'admin']` để tránh migration sau này, nhưng MVP chỉ phát sinh `user` và `admin` (Admin chỉ tạo qua seed). Mọi route ghi/Admin dùng `requireRole('admin')`; role khác `admin` nhận `403`. FE chỉ coi đúng `role === 'admin'` là Admin; các role khác (nếu có trong dữ liệu) hiển thị và xử lý như `user` thường.

## 4. Phạm vi không làm (Non-goals)

- **Không** lưu trữ, upload hoặc chia sẻ file game lậu/crack/torrent; chỉ dẫn link tải hợp pháp `https://` kèm mã SHA-256.
- **Không** cho client chọn `role` khi đăng ký (gửi kèm `role` → `400`); không cấp quyền Admin/Moderator qua API công khai.
- **Không** làm trong MVP: vai trò `uploader`/`moderator`, duyệt bài (`pending`/`rejected`), quản lý người dùng, `AuditLog`, đánh giá/xếp hạng, theo dõi/thông báo, Can You Run It, Redis/Sentry/k6/sitemap.
- **Không** quét virus/malware file (không nhận file game) và không quét virus ảnh upload trong MVP; chỉ kiểm tra ảnh bằng MIME + magic bytes + dung lượng; không dùng `sharp`.
- **Không** làm: thanh toán, chat realtime, ứng dụng mobile native, đa ngôn ngữ giao diện.
- **Không** thêm thư viện ngoài danh sách đã duyệt ở `docs/AI_CONTEXT.md` mục 2 khi chưa hỏi.

## 5. Hành trình người dùng theo tính năng (tóm tắt)

| Vai trò | Hành trình chính | Luồng chi tiết |
|---|---|---|
| Khách | Trang chủ → tìm/lọc (Ctrl+K hoặc SearchPage) → chi tiết game → tab Tải về → mở link / báo lỗi link; lưu bookmark (localStorage) | `user-flow.md` mục 1, 2 |
| Thành viên | Đăng ký → có thể đăng nhập ngay (kể cả chưa xác thực email, đủ quyền `user`) → xác thực email (tùy chọn, có nhắc) → bookmark (gộp từ khách), bình luận; Google OAuth cho tài khoản user | `user-flow.md` mục 2, 3, 4 |
| Admin | Đăng nhập mật khẩu → nếu chưa bật TOTP chỉ vào `/admin/security` để bật TOTP → lần sau đăng nhập qua TOTP → quản lý game/thể loại/phiên bản → xuất bản → xử lý báo lỗi link, takedown | `user-flow.md` mục 5, 6, 7 |
| Khách / chủ nội dung | Gửi yêu cầu gỡ nội dung (takedown) → Admin xử lý | `user-flow.md` mục 8 |

## 6. Thứ tự thực hiện (tóm tắt từ `lo-trinh.xlsx`)

1. **Giai đoạn 1 - Lên kế hoạch:** G1.1 → G1.2 → G1.3.
2. **Giai đoạn 2 - Thiết kế:** G2.1 → G2.2 → G2.3 → G2.4 → G2.5 (đã chốt trong bản tài liệu này).
3. **Giai đoạn 3 - Dựng khung:** 0.BE1 → 0.BE2 → 0.FE1 → 0.FE2 → 0.BE3.
4. **Giai đoạn 4 - Lập trình MVP:** theo cột "Làm sau" của từng mã việc (0.BE3 → 1.BE1 → 1.BE2 → 1.BE4 → 1.BE3 → ... → 9.FE1).
5. **Giai đoạn 5 - Kiểm thử, tối ưu:** 7.BE2 → T.1.
6. **Giai đoạn 6 - Triển khai:** 7.BE3 → 7.FE1 → 7.FE2 → O.1.
7. **Sau khi MVP chạy ổn định:** các mã Mở rộng 6.x → 8.x → 9.BE1, 9.FE2 → 10.x (9.BE2, 9.BE3, 9.FE1 là việc MVP; quản lý người dùng nằm trong nhóm 9.BE1/9.FE2).
