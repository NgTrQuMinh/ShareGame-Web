# THIẾT KẾ CƠ SỞ DỮ LIỆU (MONGODB & MONGOOSE)

## 1. Danh sách Collections & Trường dữ liệu

### `users`

- `_id`: ObjectId
- `username`: String (required, unique, trim)
- `email`: String (required, unique, lowercase, trim)
- `passwordHash`: String (required, `select: false`)
- `role`: String (enum: `['user', 'uploader', 'moderator', 'admin']`, default: `'user'`)
- `isVerified`: Boolean (default: `false`)
- `totpSecret`: String (`select: false`, dùng cho 2FA Admin)
- `createdAt`, `updatedAt`: Date

### `genres`

- `_id`: ObjectId
- `name`: String (required, unique, trim)
- `slug`: String (required, unique, lowercase)
- `createdAt`, `updatedAt`: Date

### `games`

- `_id`: ObjectId
- `title`: String (required, trim)
- `slug`: String (required, unique, lowercase)
- `titleSearch`: `[String]` (mảng các từ đã bỏ dấu để tìm kiếm nhanh, ví dụ: `["de", "che"]`)
- `cover`: String (required, URL ảnh bìa)
- `screenshots`: `[String]` (danh sách URL ảnh chụp màn hình)
- `genres`: `[ObjectId]` (ref: `'Genre'`)
- `description`: String (required)
- `installGuide`: String (default: `''`)
- `requirements`: Object gồm `minimum` và `recommended`, mỗi mức có:
  - `cpuText`: String, `gpuText`: String
  - `cpuId`: ObjectId (ref: `'Hardware'`, optional - dùng từ Phase 6)
  - `gpuId`: ObjectId (ref: `'Hardware'`, optional - dùng từ Phase 6)
  - `ramGB`: Number, `storageGB`: Number, `os`: String
- `license`: String (required)
- `isFeatured`: Boolean (default: `false`)
- `status`: String (enum: `['draft', 'pending', 'published', 'rejected', 'removed']`, default: `'draft'`)
- `createdAt`, `updatedAt`: Date

### `comments`

- `_id`: ObjectId
- `gameId`: ObjectId (ref: `'Game'`, required)
- `userId`: ObjectId (ref: `'User'`, required)
- `parentId`: ObjectId (ref: `'Comment'`, default: `null`)
- `rootId`: ObjectId (ref: `'Comment'`, default: `null`)
- `depth`: Number (min: 0, max: 2, default: 0)
- `content`: String (required, trim)
- `isHidden`: Boolean (default: `false`)
- `createdAt`, `updatedAt`: Date

### `bookmarks`

- `_id`: ObjectId
- `userId`: ObjectId (ref: `'User'`, required)
- `gameId`: ObjectId (ref: `'Game'`, required)
- `createdAt`: Date

### `releases`

- `_id`: ObjectId
- `gameId`: ObjectId (ref: `'Game'`, required)
- `type`: String (enum: `['base', 'update', 'translation', 'mod']`, required)
- `version`: String (required)
- `releasedAt`: Date (required)
- `links`: Array of Subdocuments:
  - `_id`: ObjectId
  - `provider`: String (required)
  - `url`: String (required, chỉ nhận `https://`)
  - `sizeBytes`: Number (required)
  - `sha256`: String (required, đúng 64 ký tự hex)
  - `status`: String (enum: `['alive', 'dead', 'unknown']`, default: `'unknown'`)
- `createdAt`, `updatedAt`: Date

### `linkreports`

- `_id`: ObjectId
- `releaseId`: ObjectId (ref: `'Release'`, required)
- `linkId`: ObjectId (required)
- `reason`: String (required, trim)
- `status`: String (enum: `['pending', 'resolved', 'rejected']`, default: `'pending'`)
- `createdAt`, `updatedAt`: Date

### `hardwares` *(Mở rộng - Phase 6)*

- `_id`: ObjectId
- `type`: String (enum: `['cpu', 'gpu']`, required)
- `name`: String (required, trim)
- `score`: Number (required)
- `source`: String (required)

---

## 2. Danh sách Index tối ưu truy vấn

1. **`users`:** `{ email: 1 }` (unique), `{ username: 1 }` (unique).
2. **`genres`:** `{ slug: 1 }` (unique).
3. **`games`:**
   - `{ slug: 1 }` (unique) — Truy vấn chi tiết game.
   - `{ status: 1, isFeatured: 1, updatedAt: -1 }` — Lấy danh sách game nổi bật & trang chủ.
   - `{ status: 1, genres: 1, createdAt: -1 }` — Lọc game theo thể loại.
   - `{ titleSearch: 1 }` — Tìm kiếm gợi ý nhanh (`/games/suggest`).
   - Text Index trên `{ title: "text", description: "text" }` với `{ default_language: "none" }` — Tìm kiếm toàn văn.
4. **`comments`:** `{ gameId: 1, isHidden: 1, rootId: 1, createdAt: 1 }` — Tải cây bình luận theo game.
5. **`bookmarks`:** `{ userId: 1, gameId: 1 }` (unique) — Tránh lưu trùng và kiểm tra trạng thái yêu thích.
6. **`releases`:** `{ gameId: 1, type: 1, releasedAt: -1 }` — Tải danh sách phiên bản theo game.
7. **`linkreports`:** `{ linkId: 1, status: 1 }` với `partialFilterExpression: { status: "pending" }` (unique) — Ngăn tạo trùng phiếu đang chờ xử lý cho cùng một link.

---

## 3. ĐỀ XUẤT – chờ duyệt (G2.5)

- **`users`:** thêm `googleId: String` (unique, sparse); `passwordHash` chỉ bắt buộc khi không có `googleId`.
- **`takedowns`:** `gameId?`, `claimantName`, `claimantEmail`, `reason`, `evidenceUrl?`, `status` (`pending` | `resolved` | `rejected`, default `pending`), `createdAt`, `updatedAt`.
- **`authtokens`:** `userId`, `type` (`verify_email` | `reset_password`), `tokenHash`, `expiresAt`, `usedAt?`. Index `{ tokenHash: 1 }` (unique), TTL trên `expiresAt`.
- **Index thêm cho `games`:** `{ status: 1, createdAt: -1 }`, `{ status: 1, title: 1 }`.
