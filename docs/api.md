# HỢP ĐỒNG API (API CONTRACT)

> Tất cả đường dẫn đều có tiền tố `/api`. Frontend và Backend dùng **chính xác** tên trường dưới đây.
> File này là hợp đồng chính thức (đã gộp và duyệt các mục ĐỀ XUẤT G2.5 và các quyết định bổ sung ngày 2027-01-01).
> Quy ước chung: `docs/AI_CONTEXT.md`. Dữ liệu: `docs/database.md`. Kiến trúc: `docs/kien-truc.md`.

## 0. Quy ước chung

### 0.1. Định dạng dữ liệu
- Request/Response: `application/json; charset=utf-8` (riêng upload dùng `multipart/form-data`).
- Ngày giờ: chuỗi ISO 8601 UTC (ví dụ `2027-01-01T08:00:00.000Z`).
- ID: chuỗi ObjectId 24 ký tự hex; sai định dạng trả `400` kèm `errors` theo trường.
- URL ảnh/link: chỉ nhận `https://`; `sha256`: đúng 64 ký tự hex (chuẩn hóa lowercase).
- Validate bằng Zod `.strict()` cho body/params/query; field lạ bị từ chối (`400`).

### 0.2. Response thành công
- Đơn: `{ "data": ... }`
- Danh sách phân trang: `{ "data": [...], "meta": { "page": 1, "limit": 20, "total": 100 } }`
- Phân trang: `page` ≥ 1 (mặc định 1); `limit` 1–50 (mặc định 20); vượt khoảng → `400`.

### 0.3. Response lỗi
```json
{ "message": "Thông báo lỗi chung", "errors": [{ "field": "tenTruong", "message": "Chi tiết" }] }
```
`errors` chỉ có khi lỗi theo từng trường (validate).

| Mã | Khi nào | `message` chuẩn |
|---|---|---|
| `400` | Dữ liệu sai / validate | `"Dữ liệu không hợp lệ"` (kèm `errors`) |
| `401` | Chưa đăng nhập / token sai hoặc hết hạn | `"Chưa đăng nhập"` (login sai: `"Email hoặc mật khẩu không đúng"`) |
| `403` | Không đủ quyền | `"Bạn không có quyền thực hiện thao tác này"` |
| `404` | Không tìm thấy tài nguyên / đường dẫn lạ | `"Không tìm thấy game"` / `"Không tìm thấy đường dẫn"` |
| `409` | Trùng dữ liệu / xung đột trạng thái | Thông báo cụ thể theo endpoint |
| `429` | Vượt giới hạn tần suất | `"Bạn thao tác quá nhanh, vui lòng thử lại sau"` (kèm `Retry-After`) |
| `500` | Lỗi server | `"Lỗi hệ thống"` (chi tiết chỉ ghi log) |

> `403` cũng dùng khi Admin chưa bật TOTP gọi API ngoài danh sách được phép (mục 0.4) — dùng đúng message chuẩn `"Bạn không có quyền thực hiện thao tác này"`.

### 0.4. Xác thực & cookie
- JWT lưu trong cookie `token`: `httpOnly`, `sameSite: 'lax'`, `secure` khi production, hạn `JWT_EXPIRES_IN` (mặc định 7 ngày). Payload: `{ sub: userId, role, purpose: 'access', tokenVersion }`.
- **`requireAuth`:** xác minh JWT, sau đó **đọc lại user từ DB** theo `sub` và kiểm tra: user tồn tại, `purpose: 'access'`, `tokenVersion` trong token khớp `user.tokenVersion`. Thiếu/sai/lệch → `401 { message: "Chưa đăng nhập" }`. Quyền thực tế dùng `role` và `isVerified` từ DB, không tin giá trị trong token.
- Token tạm `totpToken` (`purpose: 'totp'`, hạn 10 phút) **không gọi được API khác** (trả `401`).
- `requireRole(...roles)` dùng sau `requireAuth`; thiếu quyền trả `403`. Trong MVP chỉ `requireRole('admin')` cho route Admin; role khác `admin` (kể cả dữ liệu cũ `uploader`/`moderator`) bị từ chối ở route Admin.
- **Admin chưa bật TOTP:** sau khi đăng nhập bằng mật khẩu vẫn nhận cookie `token`, nhưng chỉ được gọi `GET /api/auth/me`, `POST /api/auth/logout`, `POST /api/auth/totp/setup`, `POST /api/auth/totp/enable`; mọi API yêu cầu đăng nhập khác (kể cả bình luận, bookmark, toàn bộ `/api/admin/*`) trả `403` cho đến khi bật TOTP thành công.
- **Tài khoản chưa xác thực email (`isVerified: false`):** vẫn đăng nhập được và có **đầy đủ quyền của `user`** (bình luận, sửa/xóa bình luận của mình, bookmark, merge); `isVerified` không phải điều kiện phân quyền trong MVP, chỉ để FE hiển thị nhắc xác thực + nút gửi lại email.
- **Google OAuth:** **chặn hoàn toàn với tài khoản Admin** (không liên kết, không tạo phiên). Dùng cookie `oauthState` (httpOnly, 5 phút, `sameSite: 'lax'`).
- Đăng xuất xóa cookie `token` và `totpToken`.
- Không bao giờ trả `passwordHash`, `totpSecret`, `totpPendingSecret`, `tokenVersion`, `__v`.

**User công khai (`UserPublic`):** `{ id, username, email, role, isVerified, totpEnabled }`
- `role`: `'user' | 'uploader' | 'moderator' | 'admin'` (MVP chỉ phát sinh `'user'` và `'admin'`; FE chỉ coi đúng `role === 'admin'` là Admin, role khác hiển thị như user thường).
- `totpEnabled`: `true` khi Admin đã bật TOTP (`totpSecret` có giá trị), ngược lại `false`.

### 0.4.1. Thứ tự middleware chuẩn
- Route công khai: `rateLimit` (IP, nếu có) → `validate` → controller.
- Route yêu cầu đăng nhập/quyền: `rateLimit` (IP, nếu có) → `requireAuth` (+ `requireRole`) → `rateLimit` (theo user, nếu có — đặt ngay sau `requireAuth` vì cần user) → `validate` → controller.
- Upload ảnh: `requireAuth` → `requireRole('admin')` → `multer` (bộ nhớ) → kiểm tra file → controller.

### 0.5. Rate limit (theo IP hoặc theo user)

| Endpoint | Giới hạn | Khóa |
|---|---|---|
| `POST /api/auth/register` | 5 lần / 15 phút | IP |
| `POST /api/auth/login` | 10 lần / 15 phút | IP |
| `POST /api/auth/verify-email` | 5 lần / 15 phút | IP |
| `POST /api/auth/resend-verification` | 3 lần / 15 phút | User |
| `POST /api/auth/forgot-password` | 5 lần / 15 phút | IP |
| `POST /api/auth/reset-password` | 5 lần / 15 phút | IP |
| `POST /api/auth/totp/verify` | 5 lần / 5 phút | IP |
| `POST /api/games/:id/comments` | 5 lần / phút | User |
| `POST /api/reports` | 5 lần / 10 phút | IP |
| `POST /api/takedowns` | 3 lần / 1 giờ | IP |

Vượt giới hạn: `429 { "message": "Bạn thao tác quá nhanh, vui lòng thử lại sau" }` + header `Retry-After`.

### 0.6. Kiểu dữ liệu dùng chung

```ts
UserPublic = { id: string; username: string; email: string; role: 'user' | 'uploader' | 'moderator' | 'admin'; isVerified: boolean; totpEnabled: boolean }

GameCard = {
  _id: string; title: string; slug: string; cover: string;
  genres: { _id: string; name: string; slug: string }[];
  license: string; isFeatured: boolean; updatedAt: string;
}

Game = {
  _id: string; title: string; slug: string; cover: string; screenshots: string[];
  genres: { _id: string; name: string; slug: string }[];
  description: string; installGuide: string;
  requirements: {
    minimum: RequirementLevel; recommended: RequirementLevel;
  };
  license: string; isFeatured: boolean;
  status: 'draft' | 'pending' | 'published' | 'rejected' | 'removed';
  createdAt: string; updatedAt: string;
}
RequirementLevel = {
  cpuText: string; gpuText: string;
  cpuId?: string | null; gpuId?: string | null;
  ramGB: number; storageGB: number; os: string;
}

Comment = {
  _id: string; gameId: string; user: { _id: string; username: string };
  parentId: string | null; rootId: string | null; depth: 0 | 1 | 2;
  content: string; createdAt: string; updatedAt: string;
}
CommentNode = Comment & { replies: CommentNode[] }

Release = {
  _id: string; gameId: string; type: 'base' | 'update' | 'translation' | 'mod';
  version: string; releasedAt: string;
  links: { _id: string; provider: string; url: string; sizeBytes: number; sha256: string; status: 'alive' | 'dead' | 'unknown' }[];
  createdAt: string; updatedAt: string;
}

Report = { _id: string; releaseId: string; linkId: string; reason: string; status: 'pending' | 'resolved' | 'rejected'; createdAt: string; updatedAt: string }
Takedown = { _id: string; gameId: string | null; claimantName: string; claimantEmail: string; reason: string; evidenceUrl: string | null; status: 'pending' | 'resolved' | 'rejected'; createdAt: string; updatedAt: string }
```

---

## 1. Xác thực & Tài khoản (`/api/auth`)

### `POST /api/auth/register` *(Công khai, rate limit)*
- Body: `{ username, email, password }` — Zod `.strict()`; **gửi kèm `role` (hoặc field lạ khác) bị từ chối `400`** và không tạo tài khoản.
  - `username`: 3–30 ký tự, `^[a-zA-Z0-9_]+$`
  - `email`: đúng định dạng email, tối đa 254 ký tự (server chuẩn hóa lowercase)
  - `password`: 8–72 ký tự
- Server tạo user với `role: 'user'`, `isVerified: false`; sinh token xác thực email (lưu SHA-256, hạn 24 giờ) và gửi email (dev: Mailtrap SMTP, production: Brevo API HTTPS bằng `fetch`).
- Nếu thiếu cấu hình mail hoặc gửi mail lỗi: chỉ ghi log (không log token), vẫn tạo user và trả `201`.
- Response `201`: `{ data: UserPublic }`
- Lỗi: `400` validate; `409` `{ message: "Email hoặc tên đăng nhập đã được sử dụng" }`.

### `POST /api/auth/login` *(Công khai, rate limit)*
- Body: `{ email, password }`
- Response `200`:
  - User thường (kể cả chưa xác thực email): set cookie `token` + `{ data: UserPublic }`
  - Admin đã bật TOTP: set cookie `totpToken` (không set `token`) + `{ data: { requiresTotp: true } }`
  - Admin chưa bật TOTP: set cookie `token` + `{ data: UserPublic }` (`totpEnabled: false`); FE chuyển `/admin/security`; mọi API khác (trừ `me`, `logout`, `totp/setup`, `totp/enable`) trả `403` cho đến khi bật TOTP.
- Lỗi `401`: `{ message: "Email hoặc mật khẩu không đúng" }` (dùng chung cho email sai và mật khẩu sai).
- Người dùng chưa xác thực email vẫn đăng nhập được và có đầy đủ quyền `user` (mục 0.4).

### `POST /api/auth/logout` *(Đăng nhập)*
- Response `204`: xóa cookie `token` (và `totpToken` nếu có).

### `GET /api/auth/me` *(Đăng nhập)*
- Response `200`: `{ data: UserPublic }`
- Lỗi: `401` nếu thiếu/sai token hoặc chỉ có `totpToken`.

### `POST /api/auth/verify-email` *(Công khai, rate limit)*
- Body: `{ token }`
- Token hợp lệ, chưa dùng, chưa hết hạn → `isVerified = true`, set `usedAt` → `204`.
- Lỗi `400`: `{ message: "Liên kết xác thực không hợp lệ hoặc đã hết hạn" }`.

### `POST /api/auth/resend-verification` *(Đăng nhập, rate limit)*
- Nếu đã xác thực (`isVerified: true`): không làm gì, trả `204`.
- Nếu chưa xác thực: sinh token xác thực mới (lưu SHA-256, hạn 24 giờ) và gửi email.
- Chỉ khi gửi mail **thành công** mới vô hiệu token xác thực cũ chưa dùng (đặt `usedAt`); nếu gửi mail lỗi: ghi log, xóa token mới vừa tạo, **giữ nguyên token cũ**, vẫn trả `204`.

### `POST /api/auth/forgot-password` *(Công khai, rate limit)*
- Body: `{ email }`
- Luôn trả `204` để không lộ email có tồn tại hay không; nếu email tồn tại thì sinh token đặt lại mật khẩu (hạn 1 giờ) và gửi mail.
- Chỉ vô hiệu token đặt lại mật khẩu cũ chưa dùng sau khi gửi mail thành công; gửi lỗi/thiếu cấu hình mail chỉ ghi log, không vô hiệu token cũ, vẫn trả `204`.

### `POST /api/auth/reset-password` *(Công khai, rate limit)*
- Body: `{ token, password }` (`password` 8–72 ký tự)
- Token hợp lệ, chưa dùng, chưa hết hạn → cập nhật `passwordHash`, đặt `isVerified: true`, tăng `tokenVersion` (thu hồi mọi phiên đăng nhập cũ), đánh dấu `usedAt` token này và vô hiệu các token xác thực/đặt lại mật khẩu còn hiệu lực của user → `204`.
- Lỗi `400`: `{ message: "Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn" }`.

### `GET /api/auth/google` & `GET /api/auth/google/callback` *(Công khai)*
- `/google`: sinh `state` ngẫu nhiên, lưu cookie `oauthState` (httpOnly, 5 phút), chuyển hướng `302` sang Google.
- `/google/callback?code&state`:
  - Kiểm tra `state` khớp cookie; xóa `oauthState`.
  - Đổi `code` lấy profile Google (yêu cầu `email_verified`).
  - **Chặn Admin:** nếu user tìm theo `googleId` hoặc theo `email` có `role === 'admin'` → không liên kết, không set cookie, chuyển hướng `302` về `${CLIENT_URL}/login?error=google`.
  - Tìm user theo `googleId`; nếu chưa có thì tìm theo `email`:
    - Có user `role: 'user'`, `isVerified: true`: liên kết `googleId`, giữ nguyên `passwordHash`.
    - Có user `role: 'user'`, `isVerified: false`: liên kết `googleId`, **xóa `passwordHash`**, đặt `isVerified: true`, tăng `tokenVersion` (thu hồi phiên cũ), vô hiệu token xác thực/đặt lại còn hiệu lực.
    - Chưa có user: tạo mới (`role: 'user'`, `isVerified: true`, `passwordHash` không có, `googleId`, username sinh từ email và đảm bảo unique).
  - Set cookie `token` (kèm `tokenVersion`) → chuyển hướng `302` về `CLIENT_URL`.
  - Lỗi/state sai → chuyển hướng `302` về `${CLIENT_URL}/login?error=google` (không set cookie `token`).

### `POST /api/auth/totp/setup` *(Admin, kể cả chưa bật TOTP)*
- Sinh secret TOTP mới, lưu `totpPendingSecret` (chưa bật), trả `200`: `{ data: { otpauthUrl } }` (nhãn `ShareGameWeb:<email>`).
- Nếu TOTP đã bật → `409` `{ message: "Bảo mật 2 lớp đã được bật" }`.

### `POST /api/auth/totp/enable` *(Admin, kể cả chưa bật TOTP)*
- Body: `{ code }` (`^\d{6}$`)
- Xác minh mã với `totpPendingSecret` → chuyển thành `totpSecret`, xóa `totpPendingSecret` → `204`. Sau khi bật, các phiên đăng nhập sau mới yêu cầu bước TOTP; phiên hiện tại dùng tiếp cookie `token` (đã qua `requireAuth` theo DB nên `totpEnabled` cập nhật ngay).
- Lỗi `400`: `{ message: "Mã xác thực không đúng" }` hoặc `{ message: "Chưa thiết lập TOTP" }`.

### `POST /api/auth/totp/verify` *(Rate limit, cần cookie `totpToken`)*
- Body: `{ code }` (`^\d{6}$`)
- Xác minh mã với `totpSecret` của user trong `totpToken` → set cookie `token`, xóa `totpToken`, trả `200`: `{ data: UserPublic }`.
- Lỗi `401`: `{ message: "Phiên xác thực không hợp lệ hoặc đã hết hạn" }`; `400`: `{ message: "Mã xác thực không đúng" }`.

---

## 2. Game (`/api/games` & `/api/admin/games`)

> **Thứ tự route:** `/api/games/featured` và `/api/games/suggest` khai báo trước `/api/games/:slug`.

### `GET /api/games?q&genre&sort&page&limit` *(Công khai)*
- Query:
  - `q`: chuỗi tìm (tùy chọn, tối đa 200 ký tự) — tìm không dấu/có dấu qua `titleSearch`, hỗ trợ toàn văn mô tả; xem `kien-truc.md` mục 5.3.
  - `genre`: slug thể loại (tùy chọn).
  - `sort`: `newest` (mặc định) \| `oldest` \| `title_asc`; giá trị khác → `400`.
  - `page`, `limit` theo mục 0.2.
- Chỉ trả game `status: 'published'`.
- Response `200`: `{ data: [GameCard], meta: { page, limit, total } }` — **không trả `description`**.

### `GET /api/games/featured` *(Công khai)*
- Response `200`: `{ data: [GameCard] }` — tối đa 10 game `published` có `isFeatured: true`, sắp xếp `updatedAt` giảm dần.

### `GET /api/games/suggest?q` *(Công khai)*
- `q` rỗng/thiếu → `{ data: [] }`; regex đầu từ đã escape; chỉ game `published`; tối đa 8.
- Response `200`: `{ data: [{ _id, title, slug, cover }] }`.

### `GET /api/games/:slug` *(Công khai)*
- Chỉ game `published`; sai slug hoặc game `removed` → `404` `{ message: "Không tìm thấy game" }`.
- Response `200`: `{ data: Game }` (không có `titleSearch`).

### `GET /api/admin/games?q&status&page&limit` *(Admin)*
- Query: `q` (tìm theo tên, không dấu/có dấu), `status` (một trong 5 trạng thái, tùy chọn), `page`, `limit`.
- Trả **mọi trạng thái**, sắp xếp `updatedAt` giảm dần.
- Response `200`: `{ data: [{ _id, title, slug, cover, genres, license, status, isFeatured, updatedAt }], meta }`.

### `GET /api/admin/games/:id` *(Admin)*
- Response `200`: `{ data: Game }` (mọi trạng thái). Sai id `400`; không tồn tại `404`.

### `POST /api/games` *(Admin)*
- Body:
  ```json
  {
    "title": "Đế Chế",
    "slug": "de-che",
    "cover": "https://res.cloudinary.com/.../cover.webp",
    "screenshots": ["https://..."],
    "genres": ["<genreId>"],
    "description": "Mô tả...",
    "installGuide": "Hướng dẫn...",
    "requirements": {
      "minimum": { "cpuText": "...", "gpuText": "...", "cpuId": null, "gpuId": null, "ramGB": 4, "storageGB": 20, "os": "Windows 10" },
      "recommended": { "cpuText": "...", "gpuText": "...", "ramGB": 8, "storageGB": 40, "os": "Windows 11" }
    },
    "license": "Miễn phí",
    "isFeatured": false,
    "status": "draft"
  }
  ```
- Validate: `title` 2–200; `slug` `^[a-z0-9]+(?:-[a-z0-9]+)*$` tối đa 200; `cover` https URL; `screenshots` mảng https URL tối đa 20 (mặc định `[]`); `genres` mảng ObjectId tối thiểu 1 (tất cả phải tồn tại, nếu không → `400` field `genres`); `description` 1–20000; `installGuide` tối đa 20000 (mặc định `''`); `requirements` bắt buộc gồm `minimum` và `recommended`, mỗi mức có `cpuText`/`gpuText` 1–200, `ramGB`/`storageGB` số ≥ 0, `os` 1–100, `cpuId`/`gpuId` ObjectId hoặc `null` (tùy chọn); `license` 1–100; `isFeatured` boolean (mặc định `false`); `status` enum (mặc định `'draft'`).
- Server tự cập nhật `titleSearch` từ `title`.
- Response `201`: `{ data: Game }`. Trùng `slug` → `409` `{ message: "Slug đã tồn tại" }`.

### `PATCH /api/games/:id` *(Admin)*
- Body: một phần các trường như `POST /api/games` (ít nhất 1 trường); nếu đổi `title` thì cập nhật `titleSearch`; `slug` trùng → `409`.
- Response `200`: `{ data: Game }`.

### `DELETE /api/games/:id` *(Admin)*
- Ẩn game: đặt `status: 'removed'` (không xóa cứng).
- Response `204`.

---

## 3. Thể loại & Upload

### `GET /api/genres` *(Công khai)*
- Response `200`: `{ data: [{ _id, name, slug }] }` (sắp xếp `name` tăng dần).

### `POST /api/genres` *(Admin)*
- Body: `{ name }` (2–50 ký tự). Server tự sinh `slug` từ `name` (bỏ dấu, `đ → d`, gạch nối).
- Response `201`: `{ data: { _id, name, slug } }`. Trùng tên/slug → `409` `{ message: "Thể loại đã tồn tại" }`.

### `PATCH /api/genres/:id` *(Admin)*
- Body: `{ name }` (2–50 ký tự); cập nhật `slug` tương ứng.
- Response `200`: `{ data: { _id, name, slug } }`. Trùng → `409`.

### `DELETE /api/genres/:id` *(Admin)*
- Nếu còn game (trạng thái khác `removed`) tham chiếu thể loại → `409` `{ message: "Thể loại đang được sử dụng bởi game" }`.
- Thành công → `204`.

### `POST /api/uploads` *(Admin)*
- `multipart/form-data`, chỉ nhận 1 file field `image`; `multer` memory storage (`limits: { fileSize: 5 * 1024 * 1024, files: 1 }`); **không ghi file tạm, không giữ tên file gốc**.
- **MVP không quét virus/malware và không dùng `sharp`** (non-goal); chỉ kiểm tra ảnh:
  - `mimetype` thuộc `image/jpeg`, `image/png`, `image/webp` (không tin `Content-Type`/đuôi file một mình);
  - magic bytes khớp: JPEG `FF D8 FF`, PNG `89 50 4E 47 0D 0A 1A 0A`, WebP `RIFF` (byte 0–3) + `WEBP` (byte 8–11);
  - từ chối SVG, GIF và mọi định dạng khác.
- Đẩy buffer trực tiếp lên Cloudinary (thư mục `sharegame`), không lưu file game.
- Response `201`: `{ data: { url } }` (`secure_url`).
- Lỗi `400` kèm `errors: [{ field: "image", message }]` (thiếu file, sai loại, file giả mạo, quá 5MB); Cloudinary lỗi/timeout → `500 { message: "Lỗi hệ thống" }` (chi tiết chỉ ghi log).

---

## 4. Bình luận & Bookmark

### `GET /api/games/:id/comments?page&limit` *(Công khai)*
- `:id` là ObjectId của game; game không tồn tại hoặc không `published` → `404` `{ message: "Không tìm thấy game" }`.
- Phân trang trên bình luận gốc (`parentId: null`), sắp xếp gốc `createdAt` giảm dần; mỗi gốc kèm toàn bộ `replies` lồng nhau (tối đa 2 cấp con, `createdAt` tăng dần).
- Bình luận ẩn (`isHidden: true`) và toàn bộ nhánh con bị loại khỏi kết quả.
- Response `200`: `{ data: [CommentNode], meta: { page, limit, total } }` (`total` là số bình luận gốc).

### `POST /api/games/:id/comments` *(Đăng nhập, rate limit 5 lần/phút/user)*
- Mọi tài khoản đã đăng nhập, kể cả chưa xác thực email, đều được bình luận.
- Body: `{ content, parentId? }` — `content` sau trim 1–1000 ký tự; `parentId` (nếu có) phải là bình luận cùng game.
- Quy tắc cây: gốc có `depth: 0`, `rootId: null`; con `depth = parent.depth + 1`, `rootId = parent.rootId ?? parent._id` (cha là gốc thì `rootId = parent._id`; cha là cấp 1 thì `rootId = parent.rootId`). Trả lời bình luận `depth: 2` hoặc `parentId` khác game → `400` kèm `errors` field `parentId`. Bình luận ẩn không nhận trả lời.
- Response `201`: `{ data: Comment }`.

### `PATCH /api/comments/:id` *(Chủ bình luận)*
- Body: `{ content }` (trim 1–1000).
- Không phải chủ → `403`; không tồn tại → `404`.
- Response `200`: `{ data: Comment }`.

### `DELETE /api/comments/:id` *(Chủ bình luận hoặc Admin)*
- Ẩn mềm: đặt `isHidden: true` (giữ cây; Admin được ẩn bình luận của người khác).
- Response `204`.

### `GET /api/bookmarks` *(Đăng nhập)*
- Chỉ trả game còn `published`, sắp xếp theo thời điểm lưu giảm dần.
- Response `200`: `{ data: [GameCard] }`.

### `PUT /api/bookmarks/:gameId` *(Đăng nhập)*
- Thêm bookmark (idempotent, dùng upsert); game không tồn tại/không `published` → `404`.
- Response `204`.

### `DELETE /api/bookmarks/:gameId` *(Đăng nhập)*
- Xóa bookmark (idempotent). Response `204`.

### `POST /api/bookmarks/merge` *(Đăng nhập)*
- Body: `{ gameIds: string[] }` — mảng ObjectId, tối đa 100 (gộp bookmark khách từ localStorage).
- Bỏ qua id sai/không tồn tại/không `published`, chống trùng; gộp nhiều lần không tạo bản ghi trùng.
- Response `200`: `{ data: [GameCard] }` (danh sách bookmark hiện tại sau khi gộp).

---

## 5. Phiên bản tải, Báo lỗi & Gỡ nội dung

### `GET /api/games/:id/releases` *(Công khai)*
- `:id` là ObjectId của game `published`; game không tồn tại/không `published` → `404`.
- Response `200`: `{ data: [Release] }` (sắp xếp `releasedAt` giảm dần; FE tự nhóm theo `type`).

### `POST /api/games/:id/releases` *(Admin)*
- Body:
  ```json
  {
    "type": "base",
    "version": "1.0.0",
    "releasedAt": "2027-01-01T00:00:00.000Z",
    "links": [
      { "provider": "Google Drive", "url": "https://...", "sizeBytes": 1073741824, "sha256": "<64 hex>", "status": "unknown" }
    ]
  }
  ```
- Validate: `type` enum `base|update|translation|mod`; `version` 1–50; `releasedAt` ngày hợp lệ; `links` mảng 1–50, mỗi link: `provider` 1–100, `url` chỉ `https://`, `sizeBytes` số nguyên > 0, `sha256` 64 ký tự hex, `status` enum (mặc định `'unknown'`).
- Response `201`: `{ data: Release }`.

### `PATCH /api/releases/:id` *(Admin)*
- Body: một phần như trên (ít nhất 1 trường). Nếu gửi `links`: thay thế toàn bộ danh sách link; link gửi kèm `_id` hợp lệ của release thì giữ `_id` cũ, không có `_id` thì tạo mới, link cũ không còn trong mảng bị xóa.
- Response `200`: `{ data: Release }`.

### `DELETE /api/releases/:id` *(Admin)*
- Xóa phiên bản và xóa kèm toàn bộ `linkreports` của phiên bản đó.
- Response `204`.

### `POST /api/reports` *(Công khai, rate limit)*
- Body: `{ releaseId, linkId, reason }` — `releaseId`, `linkId` là ObjectId hợp lệ; `reason` sau trim 1–500 ký tự.
- `releaseId` không tồn tại hoặc `linkId` không thuộc `release.links` → `400` kèm `errors` field tương ứng.
- Nếu đã có phiếu `pending` cho cùng `linkId` → `409` `{ message: "Link này đã có phiếu báo lỗi đang chờ xử lý" }`.
- Response `201`: `{ data: Report }`.

### `GET /api/reports?status&page&limit` *(Admin)*
- Query: `status` (tùy chọn: `pending|resolved|rejected`), `page`, `limit`; sắp xếp `createdAt` giảm dần.
- Response `200`: `{ data: [Report], meta }`.

### `PATCH /api/reports/:id` *(Admin)*
- Body: `{ status: 'resolved' | 'rejected' }`.
- Chỉ xử lý phiếu đang `pending`; phiếu đã xử lý → `409` `{ message: "Phiếu đã được xử lý" }`.
- Response `200`: `{ data: Report }`. (Việc cập nhật trạng thái link tải sang `dead` hoặc thay link nằm ở `PATCH /api/releases/:id`.)

### `POST /api/takedowns` *(Công khai, rate limit)*
- Body: `{ gameId?, claimantName, claimantEmail, reason, evidenceUrl? }`
  - `gameId`: ObjectId tùy chọn; nếu gửi phải là game tồn tại (mọi trạng thái), sai → `400` field `gameId`.
  - `claimantName`: 2–100; `claimantEmail`: email hợp lệ; `reason`: 10–2000; `evidenceUrl`: https URL tùy chọn.
- Response `201`: `{ data: Takedown }`.

### `GET /api/takedowns?status&page&limit` *(Admin)*
- Query: `status` (tùy chọn: `pending|resolved|rejected`), `page`, `limit`; sắp xếp `createdAt` giảm dần.
- Response `200`: `{ data: [Takedown], meta }`.

### `PATCH /api/takedowns/:id` *(Admin)*
- Body: `{ status: 'resolved' | 'rejected' }`; chỉ xử lý phiếu đang `pending`, khác → `409` `{ message: "Phiếu đã được xử lý" }`.
- Response `200`: `{ data: Takedown }`. (Admin chủ động ẩn game bằng `DELETE /api/games/:id` khi cần.)

---

## 6. Health

### `GET /api/health` *(Công khai)*
- Response `200`: `{ data: { status: "ok" } }`

---

## 7. Giai đoạn 2 - Mở rộng *(chưa triển khai trong MVP)*

- `GET /api/hardware?type&q` *(Công khai)*: tìm CPU/GPU (`type`: `cpu|gpu`), trả `{ data: [{ _id, type, name, score, source }] }`.
- `POST /api/games/:id/check` *(Công khai)*: body `{ cpuId, gpuId, ramGB }` → trả kết quả đánh giá từng phần (`smooth` \| `minimum` \| `insufficient` \| `unknown`), ghi rõ là ước tính. Chi tiết response sẽ chốt khi bắt đầu mã việc 6.BE3; không thay đổi các endpoint ở trên.
- Quản lý người dùng (xem/khóa/mở tài khoản, đổi vai trò `uploader`/`moderator`) thuộc Giai đoạn 2 — chưa có API trong MVP.
- Các tính năng đánh giá, theo dõi, thông báo, phân quyền mở rộng, `AuditLog` sẽ bổ sung hợp đồng API trước khi code (Giai đoạn 2).

---

## 8. Bảng tổng hợp endpoint

| Method | Đường dẫn | Quyền | Rate limit | Mã việc |
|---|---|---|---|---|
| GET | `/api/health` | Công khai | — | 0.BE2 |
| POST | `/api/auth/register` | Công khai | 5/15p/IP | 4.BE1 |
| POST | `/api/auth/login` | Công khai | 10/15p/IP | 1.BE3 |
| POST | `/api/auth/logout` | Đăng nhập | — | 1.BE3 |
| GET | `/api/auth/me` | Đăng nhập | — | 1.BE3 |
| POST | `/api/auth/verify-email` | Công khai | 5/15p/IP | 8.BE3 |
| POST | `/api/auth/resend-verification` | Đăng nhập | 3/15p/user | 8.BE3 |
| POST | `/api/auth/forgot-password` | Công khai | 5/15p/IP | 8.BE3 |
| POST | `/api/auth/reset-password` | Công khai | 5/15p/IP | 8.BE3 |
| GET | `/api/auth/google` | Công khai | — | 8.BE3 |
| GET | `/api/auth/google/callback` | Công khai | — | 8.BE3 |
| POST | `/api/auth/totp/setup` | Admin (kể cả chưa bật TOTP) | — | 9.BE2 |
| POST | `/api/auth/totp/enable` | Admin (kể cả chưa bật TOTP) | — | 9.BE2 |
| POST | `/api/auth/totp/verify` | Có `totpToken` | 5/5p/IP | 9.BE2 |
| GET | `/api/games` | Công khai | — | 1.BE5, 3.BE3 |
| GET | `/api/games/featured` | Công khai | — | 2.BE2 |
| GET | `/api/games/suggest` | Công khai | — | 3.BE2 |
| GET | `/api/games/:slug` | Công khai | — | 1.BE5 |
| GET | `/api/admin/games` | Admin | — | 1.BE5 |
| GET | `/api/admin/games/:id` | Admin | — | 1.BE5 |
| POST | `/api/games` | Admin | — | 1.BE5 |
| PATCH | `/api/games/:id` | Admin | — | 1.BE5 |
| DELETE | `/api/games/:id` | Admin | — | 1.BE5 |
| GET | `/api/genres` | Công khai | — | 1.BE6 |
| POST | `/api/genres` | Admin | — | 1.BE6 |
| PATCH | `/api/genres/:id` | Admin | — | 1.BE6 |
| DELETE | `/api/genres/:id` | Admin | — | 1.BE6 |
| POST | `/api/uploads` | Admin | — | 2.BE1 |
| GET | `/api/games/:id/comments` | Công khai | — | 4.BE2 |
| POST | `/api/games/:id/comments` | Đăng nhập | 5/phút/user | 4.BE2 |
| PATCH | `/api/comments/:id` | Chủ bình luận | — | 4.BE2 |
| DELETE | `/api/comments/:id` | Chủ hoặc Admin | — | 4.BE2 |
| GET | `/api/bookmarks` | Đăng nhập | — | 4.BE3 |
| PUT | `/api/bookmarks/:gameId` | Đăng nhập | — | 4.BE3 |
| DELETE | `/api/bookmarks/:gameId` | Đăng nhập | — | 4.BE3 |
| POST | `/api/bookmarks/merge` | Đăng nhập | — | 4.BE3 |
| GET | `/api/games/:id/releases` | Công khai | — | 5.BE1 |
| POST | `/api/games/:id/releases` | Admin | — | 5.BE1 |
| PATCH | `/api/releases/:id` | Admin | — | 5.BE1 |
| DELETE | `/api/releases/:id` | Admin | — | 5.BE1 |
| POST | `/api/reports` | Công khai | 5/10p/IP | 5.BE2 |
| GET | `/api/reports` | Admin | — | 5.BE2 |
| PATCH | `/api/reports/:id` | Admin | — | 5.BE2 |
| POST | `/api/takedowns` | Công khai | 3/giờ/IP | 9.BE3 |
| GET | `/api/takedowns` | Admin | — | 9.BE3 |
| PATCH | `/api/takedowns/:id` | Admin | — | 9.BE3 |
| GET | `/api/hardware` | Công khai | — | 6.BE3 (GĐ2) |
| POST | `/api/games/:id/check` | Công khai | — | 6.BE3 (GĐ2) |
