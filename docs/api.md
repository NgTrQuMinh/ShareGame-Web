# ĐẶC TẢ API (API CONTRACT)

Tất cả các đường dẫn đều có tiền tố `/api`. Frontend và Backend dùng chính xác tên trường dưới đây.

## 1. Xác thực & Tài khoản (`/api/auth`)

- **`POST /api/auth/register`** *(Công khai, Rate limit)*
  - Body: `{ username, email, password }` (Không nhận `role` từ client)
  - Response `201`: `{ data: { id, username, email, role } }`
- **`POST /api/auth/login`** *(Công khai, Rate limit)*
  - Body: `{ email, password }`
  - Response `200`: Set cookie `token` (`httpOnly`, `sameSite`) + `{ data: { id, username, email, role } }`
  - Lỗi `401`: `{ message: "Email hoặc mật khẩu không đúng" }`
- **`POST /api/auth/logout`** *(Đăng nhập)*
  - Response `204`: Xóa cookie `token`
- **`GET /api/auth/me`** *(Đăng nhập)*
  - Response `200`: `{ data: { id, username, email, role } }`

## 2. Game (`/api/games`)

- **`GET /api/games?q&genre&sort&page&limit`** *(Công khai)*
  - Query: `q` (chuỗi tìm), `genre` (slug thể loại), `sort` (`newest` | `oldest` | `title_asc`), `page` (mặc định 1), `limit` (tối đa 50).
  - Response `200`: `{ data: [{ _id, title, slug, cover, genres, license, isFeatured, updatedAt }], meta: { page, limit, total } }` *(Không trả `description`)*.
- **`GET /api/games/featured`** *(Công khai)*
  - Response `200`: `{ data: [...] }` (Tối đa 10 game `published` có `isFeatured: true`).
- **`GET /api/games/suggest?q`** *(Công khai)*
  - Response `200`: `{ data: [{ _id, title, slug, cover }] }` (Tối đa 8 game `published`).
- **`GET /api/games/:slug`** *(Công khai)*
  - Response `200`: `{ data: { ...toàn bộ trường của Game } }` (Chỉ game `published`, sai slug trả `404`).
- **`POST /api/games`** *(Admin)*
  - Body: `{ title, slug, cover, screenshots, genres, description, installGuide, requirements, license, isFeatured, status }`
  - Response `201`: `{ data: Game }`
- **`PATCH /api/games/:id`** & **`DELETE /api/games/:id`** *(Admin)*
  - `DELETE` thực hiện ẩn game (`status: 'removed'`).

## 3. Thể loại & Upload

- **`GET /api/genres`** *(Công khai)* → `{ data: [{ _id, name, slug }] }`
- **`POST /api/genres`**, **`PATCH /api/genres/:id`**, **`DELETE /api/genres/:id`** *(Admin)*: Xóa thể loại đang có game trả `409`.
- **`POST /api/uploads`** *(Admin)*: `multipart/form-data` (field `image`, chỉ JPG/PNG/WebP, tối đa 5MB) → `{ data: { url } }`.

## 4. Bình luận & Bookmark

- **`GET /api/games/:id/comments?page&limit`** *(Công khai)* → `{ data: [...], meta }`
- **`POST /api/games/:id/comments`** *(Đăng nhập, 5 lần/phút)*: Body `{ content, parentId? }` → `201` `{ data: Comment }`
- **`PATCH /api/comments/:id`**, **`DELETE /api/comments/:id`** *(Chủ bình luận hoặc Admin)*
- **`GET /api/bookmarks`** *(Đăng nhập)* → `{ data: [Game] }`
- **`PUT /api/bookmarks/:gameId`**, **`DELETE /api/bookmarks/:gameId`** *(Đăng nhập)*: Thêm/xóa bookmark.

## 5. Phiên bản tải, Báo lỗi & Gỡ nội dung

- **`GET /api/games/:id/releases`** *(Công khai)* → `{ data: [Release] }`
- **`POST /api/games/:id/releases`**, **`PATCH /api/releases/:id`**, **`DELETE /api/releases/:id`** *(Admin)*
- **`POST /api/reports`** *(Công khai, Rate limit)*: Body `{ releaseId, linkId, reason }` → `201` (Trùng phiếu `pending` trả `409`).
- **`GET /api/reports`**, **`PATCH /api/reports/:id`** *(Admin)*: Body `{ status: 'resolved' | 'rejected' }`.
- **`POST /api/takedowns`** *(Công khai, Rate limit)*: Gửi yêu cầu gỡ nội dung vi phạm bản quyền.

## 6. Kiểm tra cấu hình *(Mở rộng - Phase 6)*

- **`GET /api/hardware?type&q`** *(Công khai)*: Tìm kiếm CPU/GPU.
- **`POST /api/games/:id/check`** *(Công khai)*: Body `{ cpuId, gpuId, ramGB }` → Trả kết quả đánh giá từng phần (`smooth` | `minimum` | `insufficient` | `unknown`).

## 7. ĐỀ XUẤT – chờ duyệt (G2.5)

- `GET /api/health` *(Công khai)* → `200` `{ data: { status: "ok" } }`
- `GET /api/admin/games?q&status&page&limit` *(Admin)* → `{ data: [Game], meta }` (mọi trạng thái)
- `GET /api/admin/games/:id` *(Admin)* → `{ data: Game }`
- `POST /api/bookmarks/merge` *(Đăng nhập)*: Body `{ gameIds: string[] }` (tối đa 100) → `200` `{ data: [Game] }`, gộp nhiều lần không trùng.
- `POST /api/auth/verify-email` *(Công khai, Rate limit)*: Body `{ token }` → `204`
- `POST /api/auth/resend-verification` *(Đăng nhập, Rate limit)* → `204`
- `POST /api/auth/forgot-password` *(Công khai, Rate limit)*: Body `{ email }` → luôn `204` (không lộ email có tồn tại hay không)
- `POST /api/auth/reset-password` *(Công khai, Rate limit)*: Body `{ token, password }` → `204`
- `GET /api/auth/google`, `GET /api/auth/google/callback` *(Công khai)*: Chuyển hướng OAuth, kiểm tra `state`, set cookie `token`.
- `POST /api/auth/totp/setup` *(Admin)* → `{ data: { otpauthUrl } }`
- `POST /api/auth/totp/enable` *(Admin)*: Body `{ code }` → `204`
- `POST /api/auth/totp/verify` *(Rate limit)*: Body `{ code }` → `200` set cookie `token`. Khi Admin đã bật 2 lớp, `login` chỉ trả `{ data: { requiresTotp: true } }` kèm cookie tạm ngắn hạn, không có quyền gọi API khác.
- `POST /api/takedowns`: Body `{ gameId?, claimantName, claimantEmail, reason, evidenceUrl? }` → `201`
- `GET /api/takedowns` *(Admin)* → `{ data: [Takedown], meta }`
- `PATCH /api/takedowns/:id` *(Admin)*: Body `{ status: 'resolved' | 'rejected' }`
