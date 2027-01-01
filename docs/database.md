# THIẾT KẾ CƠ SỞ DỮ LIỆU (MONGODB & MONGOOSE)

> File này là hợp đồng dữ liệu chính thức (đã gộp và duyệt các mục ĐỀ XUẤT G2.5 và các quyết định bổ sung ngày 2027-01-01).
> Quy ước code: `docs/AI_CONTEXT.md`. Hợp đồng API: `docs/api.md`. Kiến trúc: `docs/kien-truc.md`.

## 0. Quy ước chung

- Collection đặt tên số nhiều chữ thường: `users`, `genres`, `games`, `comments`, `bookmarks`, `releases`, `linkreports`, `takedowns`, `authtokens`, `hardwares`.
- Mọi schema: `timestamps: true`, `versionKey: false`; riêng `bookmarks` chỉ bật `createdAt` (`timestamps: { createdAt: true, updatedAt: false }`).
- Field đặt `camelCase`; tham chiếu dùng `ObjectId` + `ref`; mảng ObjectId khai báo rõ.
- Field nhạy cảm đặt `select: false`; không trả ra API; service phải `.select('+field')` khi cần.
- Index khai báo **trong schema Mongoose**; khi khởi động/khởi tạo gọi `syncIndexes()` (ít nhất ở script seed/migration) để đảm bảo index thực tế khớp tài liệu.
- Ràng buộc nghiệp vụ phức tạp (ví dụ `passwordHash` bắt buộc khi không có `googleId`, cây bình luận, trùng phiếu báo lỗi) được validate thêm ở validator/service; ràng buộc đơn giản khai báo ở schema.
- Enum trạng thái và regex dùng chung:

| Field | Ràng buộc |
|---|---|
| `users.role` | `user` \| `uploader` \| `moderator` \| `admin` (mặc định `user`) |
| `games.status` | `draft` \| `pending` \| `published` \| `rejected` \| `removed` (mặc định `draft`) |
| `releases.type` | `base` \| `update` \| `translation` \| `mod` |
| `releases.links.status` | `alive` \| `dead` \| `unknown` (mặc định `unknown`) |
| `linkreports.status` | `pending` \| `resolved` \| `rejected` (mặc định `pending`) |
| `takedowns.status` | `pending` \| `resolved` \| `rejected` (mặc định `pending`) |
| `authtokens.type` | `verify_email` \| `reset_password` |
| `hardwares.type` | `cpu` \| `gpu` |
| `slug` | `^[a-z0-9]+(?:-[a-z0-9]+)*$` |
| `url` (cover, screenshot, link, evidence) | Chỉ chấp nhận `https://` |
| `sha256` | `^[0-9a-f]{64}$` (chuẩn hóa lowercase trước khi lưu) |
| `tokenHash` | SHA-256 hex của token gốc (64 ký tự hex) |

---

## 1. Danh sách collections

### `users`

| Trường | Kiểu | Ràng buộc / Mặc định |
|---|---|---|
| `_id` | ObjectId | Khóa chính |
| `username` | String | required, unique, trim, 3–30 ký tự, `^[a-zA-Z0-9_]+$` |
| `email` | String | required, unique, lowercase, trim, đúng định dạng email, tối đa 254 |
| `passwordHash` | String | required khi không có `googleId`; `select: false`; bị xóa (`undefined`/`null`) khi liên kết Google với tài khoản chưa xác thực |
| `googleId` | String | tùy chọn; unique sparse (đăng nhập Google OAuth) |
| `role` | String | enum ở mục 0, default `'user'` (MVP chỉ phát sinh `user`/`admin`; Admin chỉ tạo qua seed) |
| `isVerified` | Boolean | default `false`; Google OAuth / `reset-password` thành công đặt `true` |
| `tokenVersion` | Number | default `0`; tăng khi đổi mật khẩu (`reset-password`) hoặc liên kết Google với tài khoản chưa xác thực để thu hồi JWT cũ; không trả ra API |
| `totpSecret` | String | `select: false`, default `null` — chỉ có giá trị khi Admin đã bật TOTP |
| `totpPendingSecret` | String | `select: false`, default `null` — secret chờ xác minh sau `totp/setup` |
| `createdAt`, `updatedAt` | Date | timestamps |

- Index: `{ email: 1 }` unique; `{ username: 1 }` unique; `{ googleId: 1 }` unique, sparse.
- Ghi chú:
  - Đăng ký thường tạo `passwordHash`; tài khoản tạo mới từ Google OAuth không có `passwordHash`.
  - Liên kết Google với tài khoản cùng email:
    - `role === 'admin'`: **chặn**, không liên kết, không đổi dữ liệu.
    - `isVerified: true`: liên kết `googleId`, giữ nguyên `passwordHash`.
    - `isVerified: false`: liên kết `googleId`, xóa `passwordHash`, đặt `isVerified: true`, tăng `tokenVersion` và vô hiệu các `authtokens` còn hiệu lực của user.
  - Admin mặc định (`scripts/seed.ts`) có `role: 'admin'`, `isVerified: true`, `totpSecret: null` (chưa bật TOTP) và không liên kết Google.

### `genres`

| Trường | Kiểu | Ràng buộc / Mặc định |
|---|---|---|
| `_id` | ObjectId | Khóa chính |
| `name` | String | required, unique, trim, 2–50 ký tự |
| `slug` | String | required, unique, lowercase, trim, regex slug; server tự sinh từ `name` |
| `createdAt`, `updatedAt` | Date | timestamps |

- Index: `{ slug: 1 }` unique; `{ name: 1 }` unique.

### `games`

| Trường | Kiểu | Ràng buộc / Mặc định |
|---|---|---|
| `_id` | ObjectId | Khóa chính |
| `title` | String | required, trim, 2–200 ký tự |
| `slug` | String | required, unique, lowercase, regex slug, tối đa 200 |
| `titleSearch` | `[String]` | mảng token đã bỏ dấu (`đ → d`), lowercase; default `[]`; tự cập nhật khi tạo/sửa `title` |
| `cover` | String | required, URL `https://` |
| `screenshots` | `[String]` | URL `https://`, tối đa 20, default `[]` |
| `genres` | `[ObjectId]` | ref `'Genre'`, tối thiểu 1, các id phải tồn tại |
| `description` | String | required, 1–20000 ký tự |
| `installGuide` | String | default `''`, tối đa 20000 ký tự |
| `requirements` | Object | gồm `minimum` và `recommended`, mỗi mức là `RequirementLevel` bên dưới |
| `license` | String | required, 1–100 ký tự |
| `isFeatured` | Boolean | default `false` |
| `status` | String | enum ở mục 0, default `'draft'` |
| `createdAt`, `updatedAt` | Date | timestamps |

**`RequirementLevel` (subdocument của `requirements.minimum` / `requirements.recommended`):**

| Trường | Kiểu | Ràng buộc / Mặc định |
|---|---|---|
| `cpuText` | String | required, 1–200 |
| `gpuText` | String | required, 1–200 |
| `cpuId` | ObjectId | ref `'Hardware'`, tùy chọn, default `null` (dùng từ Giai đoạn 2) |
| `gpuId` | ObjectId | ref `'Hardware'`, tùy chọn, default `null` (dùng từ Giai đoạn 2) |
| `ramGB` | Number | required, ≥ 0 |
| `storageGB` | Number | required, ≥ 0 |
| `os` | String | required, 1–100 |

- **Index:**
  - `{ slug: 1 }` unique — truy vấn chi tiết game theo slug.
  - `{ status: 1, isFeatured: 1, updatedAt: -1 }` — game nổi bật & trang chủ.
  - `{ status: 1, genres: 1, createdAt: -1 }` — lọc game theo thể loại.
  - `{ status: 1, createdAt: -1 }` — danh sách mới nhất / phân trang.
  - `{ status: 1, title: 1 }` — sắp xếp `title_asc` và tra cứu theo tên.
  - `{ titleSearch: 1 }` — tìm kiếm gợi ý nhanh, tìm không dấu.
  - Text index `{ title: "text", description: "text" }` với `{ default_language: "none" }` — tìm kiếm toàn văn (`$text` phải ở stage đầu tiên của pipeline, không đặt trong `$facet`).
- `titleSearch`: ví dụ `"Đế Chế"` → `["de", "che"]` (hàm `normalize` trong `utils/normalize.ts`). Script `backfillTitleSearch.ts` cập nhật dữ liệu game cũ.

### `comments`

| Trường | Kiểu | Ràng buộc / Mặc định |
|---|---|---|
| `_id` | ObjectId | Khóa chính |
| `gameId` | ObjectId | ref `'Game'`, required |
| `userId` | ObjectId | ref `'User'`, required |
| `parentId` | ObjectId | ref `'Comment'`, default `null` |
| `rootId` | ObjectId | ref `'Comment'`, default `null` (bình luận gốc của nhánh) |
| `depth` | Number | min 0, max 2, default 0 |
| `content` | String | required, trim, 1–1000 ký tự |
| `isHidden` | Boolean | default `false` (ẩn mềm) |
| `createdAt`, `updatedAt` | Date | timestamps |

- Quy tắc cây: gốc `parentId: null, rootId: null, depth: 0`; con `depth = parent.depth + 1`; `rootId = parent.rootId ?? parent._id`; không cho trả lời khi cha có `depth: 2` hoặc khi cha đã `isHidden`, hoặc khác game.
- **Index:**
  - `{ gameId: 1, parentId: 1, isHidden: 1, createdAt: -1 }` — phân trang bình luận gốc.
  - `{ gameId: 1, rootId: 1, isHidden: 1, createdAt: 1 }` — tải toàn bộ trả lời của các bình luận gốc.

### `bookmarks`

| Trường | Kiểu | Ràng buộc / Mặc định |
|---|---|---|
| `_id` | ObjectId | Khóa chính |
| `userId` | ObjectId | ref `'User'`, required |
| `gameId` | ObjectId | ref `'Game'`, required |
| `createdAt` | Date | timestamps (chỉ `createdAt`, không có `updatedAt`) |

- **Index:** `{ userId: 1, gameId: 1 }` unique (chống trùng, kiểm tra trạng thái yêu thích); `{ userId: 1, createdAt: -1 }` (danh sách bookmark sắp xếp theo thời điểm lưu).

### `releases`

| Trường | Kiểu | Ràng buộc / Mặc định |
|---|---|---|
| `_id` | ObjectId | Khóa chính |
| `gameId` | ObjectId | ref `'Game'`, required |
| `type` | String | enum `base` \| `update` \| `translation` \| `mod`, required |
| `version` | String | required, trim, 1–50 ký tự |
| `releasedAt` | Date | required |
| `links` | Array of Subdocuments | 1–50 phần tử, mỗi phần tử có `_id` riêng |
| `createdAt`, `updatedAt` | Date | timestamps |

**`links[]`:**

| Trường | Kiểu | Ràng buộc / Mặc định |
|---|---|---|
| `_id` | ObjectId | Khóa phụ (dùng làm `linkId` cho `linkreports`) |
| `provider` | String | required, trim, 1–100 ký tự |
| `url` | String | required, chỉ nhận `https://` |
| `sizeBytes` | Number | required, số nguyên > 0 |
| `sha256` | String | required, đúng 64 ký tự hex (lowercase) |
| `status` | String | enum `alive` \| `dead` \| `unknown`, default `'unknown'` |

- **Index:** `{ gameId: 1, type: 1, releasedAt: -1 }` — tải danh sách phiên bản theo game.
- Khi xóa release: service xóa kèm mọi `linkreports` có `releaseId` tương ứng (cascade).

### `linkreports`

| Trường | Kiểu | Ràng buộc / Mặc định |
|---|---|---|
| `_id` | ObjectId | Khóa chính |
| `releaseId` | ObjectId | ref `'Release'`, required |
| `linkId` | ObjectId | required (là `_id` của phần tử trong `releases.links`) |
| `reason` | String | required, trim, 1–500 ký tự |
| `status` | String | enum `pending` \| `resolved` \| `rejected`, default `'pending'` |
| `createdAt`, `updatedAt` | Date | timestamps |

- **Index:**
  - `{ linkId: 1 }` **unique** với `partialFilterExpression: { status: 'pending' }` — ngăn tạo trùng phiếu đang chờ xử lý cho cùng một link; service vẫn kiểm tra và trả `409`.
  - `{ status: 1, createdAt: -1 }` — danh sách phiếu cho Admin (lọc theo trạng thái, sắp xếp mới nhất).

### `takedowns` *(chính thức trong MVP)*

| Trường | Kiểu | Ràng buộc / Mặc định |
|---|---|---|
| `_id` | ObjectId | Khóa chính |
| `gameId` | ObjectId | ref `'Game'`, tùy chọn, default `null` |
| `claimantName` | String | required, trim, 2–100 ký tự |
| `claimantEmail` | String | required, lowercase, trim, đúng định dạng email |
| `reason` | String | required, trim, 10–2000 ký tự |
| `evidenceUrl` | String | tùy chọn, default `null`, chỉ nhận `https://` |
| `status` | String | enum `pending` \| `resolved` \| `rejected`, default `'pending'` |
| `createdAt`, `updatedAt` | Date | timestamps |

- **Index:** `{ status: 1, createdAt: -1 }` — danh sách takedown cho Admin.

### `authtokens` *(chính thức trong MVP)*

| Trường | Kiểu | Ràng buộc / Mặc định |
|---|---|---|
| `_id` | ObjectId | Khóa chính |
| `userId` | ObjectId | ref `'User'`, required |
| `type` | String | enum `verify_email` \| `reset_password`, required |
| `tokenHash` | String | required, unique — SHA-256 hex của token gốc (token gốc chỉ gửi trong email, không lưu DB) |
| `expiresAt` | Date | required — `verify_email`: +24 giờ; `reset_password`: +1 giờ |
| `usedAt` | Date | default `null` — dùng một lần |
| `createdAt`, `updatedAt` | Date | timestamps |

- **Index:** `{ tokenHash: 1 }` unique; TTL index `{ expiresAt: 1 }` với `expireAfterSeconds: 0` (MongoDB tự xóa document hết hạn); `{ userId: 1, type: 1 }` (vô hiệu hóa token cũ khi gửi lại).
- Token gốc: chuỗi random 32 byte dạng hex (64 ký tự); chỉ gửi trong email, không trả trong response API, không ghi log.

### `hardwares` *(Giai đoạn 2)*

| Trường | Kiểu | Ràng buộc / Mặc định |
|---|---|---|
| `_id` | ObjectId | Khóa chính |
| `type` | String | enum `cpu` \| `gpu`, required |
| `name` | String | required, trim |
| `score` | Number | required |
| `source` | String | required (nguồn dữ liệu điểm; thiếu `source` thì không nhập) |
| `createdAt`, `updatedAt` | Date | timestamps |

- **Index:** `{ type: 1, name: 1 }` unique — tìm kiếm linh kiện theo loại/tên, chống trùng khi import.

### Collections dự kiến Giai đoạn 2 *(chưa tạo trong MVP)*

`reviews` (đánh giá 1/người/game), `follows` (theo dõi game), `notifications` (thông báo), `gamerequests` (yêu cầu & bình chọn game), `auditlogs` (nhật ký thao tác). Chi tiết trường/index sẽ được chốt và thêm vào file này trước khi code Giai đoạn 2.

---

## 2. Quan hệ giữa các collection

| Từ | Đến | Kiểu | Ghi chú |
|---|---|---|---|
| `comments.gameId` | `games._id` | n-n (nhiều comment / 1 game) | Kiểm tra game tồn tại & `published` khi public |
| `comments.userId` | `users._id` | n-n | Populate `{ _id, username }` khi trả API |
| `comments.parentId`, `comments.rootId` | `comments._id` | self ref | Cây tối đa 3 cấp (`depth` 0–2) |
| `bookmarks.userId` + `bookmarks.gameId` | `users._id`, `games._id` | unique cặp | Chống trùng |
| `games.genres[]` | `genres._id` | n-n | Xóa thể loại bị chặn nếu còn game khác `removed` |
| `releases.gameId` | `games._id` | 1-n | Một game có nhiều phiên bản theo `type` |
| `linkreports.releaseId` | `releases._id` | 1-n | Xóa release kéo theo xóa report |
| `linkreports.linkId` | `releases.links._id` | n-1 | Partial unique khi `pending` |
| `takedowns.gameId` | `games._id` | tùy chọn | Có thể null nếu không chỉ rõ game |
| `authtokens.userId` | `users._id` | 1-n | TTL theo `expiresAt` |
| `games.requirements.*.cpuId/gpuId` | `hardwares._id` | tùy chọn | Dùng từ Giai đoạn 2 |

---

## 3. Kiểm tra index theo truy vấn chính

| Truy vấn | Collection | Index sử dụng |
|---|---|---|
| Chi tiết game theo slug (`published`) | `games` | `{ slug: 1 }` |
| Danh sách/featured mới nhất | `games` | `{ status: 1, createdAt: -1 }`, `{ status: 1, isFeatured: 1, updatedAt: -1 }` |
| Lọc theo thể loại | `games` | `{ status: 1, genres: 1, createdAt: -1 }` |
| Gợi ý / tìm không dấu | `games` | `{ titleSearch: 1 }` |
| Tìm kiếm toàn văn mô tả | `games` | Text index `{ title, description }` (`$text` ở stage đầu) |
| Danh sách game Admin theo trạng thái + mới nhất | `games` | `{ status: 1, createdAt: -1 }`, `{ status: 1, title: 1 }` |
| Bình luận gốc theo game | `comments` | `{ gameId: 1, parentId: 1, isHidden: 1, createdAt: -1 }` |
| Trả lời theo nhánh gốc | `comments` | `{ gameId: 1, rootId: 1, isHidden: 1, createdAt: 1 }` |
| Trạng thái bookmark / danh sách bookmark | `bookmarks` | `{ userId: 1, gameId: 1 }` unique; `{ userId: 1, createdAt: -1 }` |
| Phiên bản theo game | `releases` | `{ gameId: 1, type: 1, releasedAt: -1 }` |
| Chặn phiếu pending trùng link | `linkreports` | Partial unique `{ linkId: 1 }` (`status: 'pending'`) |
| Danh sách phiếu báo lỗi / takedown cho Admin | `linkreports`, `takedowns` | `{ status: 1, createdAt: -1 }` |
| Token xác thực / reset | `authtokens` | `{ tokenHash: 1 }` unique; TTL `{ expiresAt: 1 }` |
| Tìm linh kiện (GĐ2) | `hardwares` | `{ type: 1, name: 1 }` |

---

## 4. Script dữ liệu & migration

| Script | Mục đích | Yêu cầu kiểm tra |
|---|---|---|
| `scripts/seed.ts` | Upsert Admin từ `ADMIN_USERNAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (role `admin`, `isVerified: true`, băm mật khẩu) và các thể loại mặc định (Hành động/`action`, Phiêu lưu/`adventure`, Nhập vai/`rpg`, Chiến thuật/`strategy`, Mô phỏng/`simulation`, Thể thao/`sports`, Đua xe/`racing`, Giải đố/`puzzle`, Kinh dị/`horror`, Độc lập/`indie`) | Chạy 2 lần số bản ghi không đổi; không in mật khẩu ra log |
| `scripts/backfillTitleSearch.ts` | Cập nhật `titleSearch` cho toàn bộ game cũ theo hàm `normalize` | Chạy lại nhiều lần cho kết quả như nhau |
| `scripts/importHardware.ts` (GĐ2) | Nhập CPU/GPU từ JSON do người dùng cung cấp | Thiếu `source` thì từ chối; không tự đặt `score` |

---

## 5. Quy tắc toàn vẹn & thay đổi dữ liệu

- **Ẩn game:** `DELETE /api/games/:id` chỉ đổi `status: 'removed'`; không xóa cứng game, release hay comment.
- **Ẩn bình luận:** `DELETE /api/comments/:id` đặt `isHidden: true`; giữ cây; khi trả API loại bỏ bình luận ẩn và toàn bộ nhánh con.
- **Thể loại:** không xóa nếu còn game có `status != 'removed'` tham chiếu; trả `409`.
- **Phiếu báo lỗi:** chỉ tạo mới khi chưa có phiếu `pending` cho cùng `linkId`; chỉ chuyển `pending → resolved|rejected` một lần.
- **Takedown:** chỉ chuyển `pending → resolved|rejected` một lần; không tự động đổi trạng thái game.
- **Release:** cập nhật `links` giữ `_id` cũ nếu client gửi kèm; link bị bỏ khỏi mảng thì xóa; xóa release thì xóa report liên quan.
- **Token & phiên đăng nhập:**
  - JWT chứa `tokenVersion`; `requireAuth` đọc user trong DB và so khớp; lệch → `401`.
  - `reset-password` thành công: cập nhật `passwordHash`, đặt `isVerified: true`, tăng `tokenVersion`, đánh dấu `usedAt` token hiện tại và vô hiệu các token xác thực/đặt lại mật khẩu còn hiệu lực của user.
  - Liên kết Google với tài khoản chưa xác thực: xóa `passwordHash`, đặt `isVerified: true`, tăng `tokenVersion`, vô hiệu token xác thực/đặt lại còn hiệu lực.
  - Gửi mail lỗi khi `resend-verification`/`forgot-password`: không vô hiệu token cũ (chỉ vô hiệu sau khi gửi thành công).
- **Tài khoản Admin:** chỉ tạo/cập nhật qua `scripts/seed.ts`; không hỗ trợ Google OAuth; khi `totpSecret` còn `null` chỉ được gọi `me`, `logout`, `totp/setup`, `totp/enable`.
- **Seed/upsert:** dùng `findOneAndUpdate(..., { upsert: true })` để chạy lại không nhân bản dữ liệu.
