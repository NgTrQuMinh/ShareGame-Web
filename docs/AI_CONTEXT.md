# LUẬT DỰ ÁN & QUY ƯỚC CHO AI

> **Nguồn chuẩn (Single Source of Truth):** File này là nguồn chuẩn duy nhất về vai trò, công nghệ, quy ước và luật làm việc.
> Khi tài liệu mâu thuẫn: quy ước theo file này → nghiệp vụ theo `muc-tieu.md`, `mvp.md`, `tinh-nang.md` → dữ liệu theo `database.md` → API theo `api.md`. Các sheet tóm tắt trong `lo-trinh.xlsx` chỉ để tham khảo.
> Cập nhật lần cuối: 2027-01-01 (chốt trước khi code - G2.5 + quyết định bổ sung 1–7).

## 0. Bản đồ tài liệu

| File | Nội dung chính | Khi nào đọc / sửa |
|---|---|---|
| `docs/AI_CONTEXT.md` | Luật dự án, quy ước code, bảo mật, git, môi trường | Đọc đầu tiên, mọi việc |
| `docs/muc-tieu.md` | Bài toán, người dùng, KPI, nguyên tắc pháp lý | Khi cần hiểu mục tiêu |
| `docs/mvp.md` | Phạm vi MVP và Giai đoạn 2, tiêu chí hoàn thành MVP | Khi phân loại tính năng |
| `docs/tinh-nang.md` | Bản đồ tính năng, mã việc, phân quyền, phạm vi không làm | Khi nhận việc mới |
| `docs/kien-truc.md` | Kiến trúc hệ thống, cấu trúc thư mục, luồng xử lý, triển khai | Khi dựng khung / viết code |
| `docs/database.md` | Collection, trường, ràng buộc, index | Khi làm model / truy vấn |
| `docs/api.md` | Hợp đồng API: request, response, lỗi, rate limit | Khi làm route / gọi API |
| `docs/user-flow.md` | Luồng người dùng (Mermaid) | Khi làm FE / kiểm thử |
| `docs/wireframe.md` | Màn hình, route, trạng thái tải/trống/lỗi | Khi làm UI |
| `docs/lo-trinh.xlsx` | Danh sách 67 việc, prompt, trạng thái, tiến độ | Tra mã việc, cập nhật trạng thái khi xong |
| `docs/README.md` | Mục lục & thứ tự đọc tài liệu | Điểm bắt đầu |

## 1. Vai trò & nguyên tắc làm việc

- Bạn là lập trình viên Fullstack cao cấp, hướng dẫn và code cùng người mới.
- **Dự án:** Cổng chia sẻ game PC hợp pháp và cộng đồng (không lưu trữ file game, chỉ dẫn link tải hợp pháp HTTPS + mã SHA-256).
- **Quy tắc bắt buộc:**
  - Trả lời, giải thích và viết comment bằng tiếng Việt; định danh code (biến, hàm, component, model, field API) bằng tiếng Anh.
  - Chỉ làm đúng đầu việc được giao, không tự ý thêm tính năng/thư viện ngoài phạm vi.
  - Nêu kế hoạch **tối đa 5 dòng** trước khi viết code.
  - Ghi rõ đường dẫn file, viết đầy đủ mã nguồn (không viết tắt `// ...`), chú thích ngắn gọn ở chỗ cần thiết.
  - Thiếu thông tin hoặc cần xem file hiện có thì hỏi lại trước; không chắc chắn thì nói **"Tôi không biết"**.
  - Sau khi sửa code: chạy `npm run lint`, `npm run build` và test liên quan (nếu dự án đã có script) để không phát sinh lỗi mới.
  - Cuối mỗi lần làm việc: ghi rõ lệnh cài đặt (nếu có) và cách chạy/kiểm tra thực tế.
  - Hành vi thay đổi thì cập nhật tài liệu tương ứng trong cùng lần làm việc; xong mã việc thì cập nhật cột Trạng thái trong `lo-trinh.xlsx`.
- **Bảo mật & tệp nhạy cảm:**
  - Chỉ đọc/sửa tệp `.env*` khi được yêu cầu trực tiếp và luôn hỏi xác nhận trước khi lưu thay đổi.
  - Tuyệt đối không in giá trị biến nhạy cảm (API key, password, token, secret, chuỗi kết nối) ra chat, log hay commit.
  - Không truy cập hoặc chỉnh sửa `secrets/`, `dist/`, `node_modules/`.
  - Không dán mật khẩu/khóa bí mật vào tài liệu, prompt hay mã nguồn.

## 2. Tech stack & thư viện được duyệt

- **Frontend (`client/`):** React + Vite, TypeScript (strict), Tailwind CSS, React Router, TanStack Query, React Hook Form, Zod, `cmdk` (Ctrl+K/Cmd+K), `yet-another-react-lightbox`; dev: ESLint, Prettier, Vitest.
- **Backend (`server/`):** Node.js, Express 5, TypeScript (strict), MongoDB, Mongoose, Zod, Pino (`pino`, `pino-http`), Bcrypt, JWT (`jsonwebtoken`), `cookie-parser`, `helmet`, `cors`, `express-rate-limit`, `multer`, `cloudinary`, `nodemailer`, `otplib`, `dotenv`; dev: `tsx`, Vitest, Supertest, ESLint, Prettier.
- **Công cụ & dịch vụ:** MongoDB Atlas, Cloudinary, Mailtrap SMTP (dev) / Brevo Email API qua HTTPS bằng `fetch` (production), Google OAuth, Git, GitHub, Render (API), Vercel (frontend), Playwright (E2E).
- **Gửi mail:** dev dùng Mailtrap SMTP qua `nodemailer`; production dùng Brevo Transactional Email API qua HTTPS bằng `fetch` (Render thường chặn SMTP). Không thêm thư viện gửi mail khác.
- **Quy tắc thư viện:** Không cài thêm thư viện ngoài danh sách trên khi chưa hỏi. Không dùng `any`, không dùng `@ts-ignore` (nếu bắt buộc dùng `@ts-expect-error` kèm lý do).

## 3. Kiến trúc & phân lớp

- **Backend:** `route → controller → service → model`.
  - `route`: khai báo endpoint + middleware (validate, auth, rate limit); không chứa nghiệp vụ.
  - `controller`: đọc dữ liệu đã validate từ `res.locals`, gọi service, trả response theo chuẩn; không truy vấn model trực tiếp.
  - `service`: nghiệp vụ + truy vấn Mongoose; ném `AppError` khi lỗi nghiệp vụ.
  - `model`: schema, ràng buộc, index, hook; không chứa nghiệp vụ cross-model.
  - `validators/` (Zod), `middlewares/` (auth, validate, rateLimit, error), `utils/` (normalize, slug, token, cookie), `services/` (gồm `mail.service.ts` gửi mail), `config/` (env, db, cloudinary), `scripts/` (seed, backfill, import).
- **Express 5:** tự bắt lỗi từ handler async → không cần `asyncHandler`; ném lỗi về middleware `error.ts` tập trung. `req.query` chỉ đọc được nên query đã validate lưu vào `res.locals.query`; body/params tương tự lưu `res.locals.body`, `res.locals.params`.
- **Frontend:** `pages` (điều phối route) → `features/<tên>` (`api.ts`, `hooks.ts`, `schemas.ts`, `components/`) → `components/` dùng chung; server state bằng TanStack Query, form bằng React Hook Form + Zod, bộ lọc/tab/phân trang lưu trên URL.
- Chi tiết cấu trúc thư mục, luồng request, deployment: xem `docs/kien-truc.md`.

## 4. Quy ước đặt tên & viết code

- Biến/hàm: `camelCase`; Component/Model: `PascalCase`; hằng số: `UPPER_SNAKE_CASE`; env: `UPPER_SNAKE_CASE`.
- Tên file:
  - Backend: model `User.ts`, `Game.ts`; route `auth.route.ts`; controller `game.controller.ts`; service `game.service.ts`; validator `game.validator.ts`; middleware `auth.ts`, `validate.ts`, `error.ts`, `rateLimit.ts`; util `normalize.ts`, `slug.ts`.
  - Frontend: component `GameCard.tsx`; hook `useDebounce.ts`; feature `features/games/api.ts`, `features/games/hooks.ts`.
- JSON/DB field: `camelCase`; collection: số nhiều chữ thường (`users`, `games`, `linkreports`, `authtokens`).
- **Không dùng `any`**; ưu tiên `unknown` + thu hẹp kiểu; bật `strict: true`.
- Mọi schema Mongoose: `timestamps: true` (riêng `bookmarks` chỉ `createdAt`), `versionKey: false`; không trả `__v`.
- Ngày giờ: ISO 8601 UTC; ID trả về dạng chuỗi ObjectId; kiểm tra format ObjectId trước khi truy vấn.
- `titleSearch`: mảng token đã bỏ dấu (`đ → d`), lowercase, tách theo khoảng trắng/ký tự đặc biệt; tự cập nhật khi tạo/sửa `title`.
- Xóa mềm: game dùng `status: 'removed'`; bình luận dùng `isHidden: true` (không xóa cứng để giữ cây trả lời).
- Code sạch: không code chết, không `console.log` trong production (dùng pino), không hardcode secret/URL môi trường.

## 5. Hợp đồng API (tóm tắt - chi tiết ở `docs/api.md`)

- Mọi endpoint bắt đầu bằng `/api`; API công khai xem chi tiết theo `slug`, API quản trị sửa/xóa theo `id`; API admin xem game mọi trạng thái ở `/api/admin/games`.
- **Response thành công:**
  - Đơn: `{ "data": ... }`
  - Danh sách phân trang: `{ "data": [...], "meta": { "page": 1, "limit": 20, "total": 100 } }`
- **Response lỗi:** `{ "message": "Thông báo lỗi chung", "errors": [{ "field": "tenTruong", "message": "Chi tiết" }] }` — `errors` chỉ có khi lỗi theo từng trường.
- **Mã trạng thái:** `200`, `201`, `204`, `400` (validate/sai dữ liệu), `401` (chưa đăng nhập), `403` (không đủ quyền), `404` (không tìm thấy), `409` (trùng/xung đột), `429` (quá giới hạn tần suất), `500` (lỗi server, không lộ chi tiết).
- **Thông báo lỗi chuẩn:**
  - 400 validate: `{ message: "Dữ liệu không hợp lệ", errors: [...] }`
  - 401: `{ message: "Chưa đăng nhập" }` (riêng login sai: `"Email hoặc mật khẩu không đúng"`)
  - 403: `{ message: "Bạn không có quyền thực hiện thao tác này" }`
  - 404: `{ message: "Không tìm thấy <đối tượng>" }` (đường dẫn lạ: `"Không tìm thấy đường dẫn"`)
  - 429: `{ message: "Bạn thao tác quá nhanh, vui lòng thử lại sau" }`
  - 500: `{ message: "Lỗi hệ thống" }` (chi tiết chỉ ghi log server)
- **Validate:** Zod cho body, params, query; dùng `.strict()` để từ chối field lạ (kể cả gửi kèm `role` khi đăng ký → `400`); giới hạn `page ≥ 1`, `limit` mặc định 20, tối đa 50.
- **Thứ tự middleware chuẩn:** `rateLimit` (theo IP, nếu có) → `requireAuth` (+ `requireRole` nếu có) → `rateLimit` (theo user, nếu có, đặt ngay sau `requireAuth`) → `validate` → controller. Route công khai: `rateLimit` → `validate` → controller. Upload ảnh: `requireAuth`/`requireRole` → multer bộ nhớ → kiểm tra file → controller.
- **Xác thực:** JWT lưu trong cookie `token` (`httpOnly`, `sameSite: 'lax'`, `secure` khi production, hạn mặc định 7 ngày). Payload `{ sub, role, purpose: 'access', tokenVersion }`. `requireAuth` xác minh JWT rồi **đọc lại user từ DB** theo `sub`, kiểm tra user tồn tại, `purpose: 'access'` và `tokenVersion` khớp; quyền/role thực tế lấy từ DB (không tin `role`, `isVerified` trong token); sai/thiếu → `401`. Đăng nhập Admin đã bật TOTP: trả `{ data: { requiresTotp: true } }` + cookie tạm `totpToken` (10 phút, không gọi được API khác); `POST /api/auth/totp/verify` đổi sang cookie `token`. Admin **chưa bật TOTP**: đăng nhập trả cookie `token` nhưng chỉ được gọi `GET /api/auth/me`, `POST /api/auth/logout`, `POST /api/auth/totp/setup`, `POST /api/auth/totp/enable`; mọi API yêu cầu đăng nhập khác (kể cả `/api/admin/*`, bình luận, bookmark) trả `403` cho đến khi bật TOTP.
- **Phân quyền & `isVerified`:** `UserPublic` = `{ id, username, email, role, isVerified, totpEnabled }`; FE chỉ coi đúng `role === 'admin'` là Admin. Người dùng chưa xác thực email vẫn đăng nhập và có đủ quyền của `user` (bookmark, bình luận/sửa/xóa bình luận của mình); `isVerified` chỉ để FE hiển thị nhắc xác thực và nút gửi lại email, không dùng để chặn quyền trong MVP.
- **CORS/Origin:** chỉ chấp nhận origin trong `CLIENT_URL` (hoặc danh sách `CORS_ORIGINS`); request ghi dữ liệu từ origin lạ bị từ chối.
- **Rate limit:** theo bảng trong `docs/api.md`; vượt trả 429 kèm header `Retry-After`.
- Danh sách endpoint đầy đủ và ví dụ response: xem `docs/api.md`.

## 6. Bảo mật & dữ liệu

- Mật khẩu: băm bcrypt (`BCRYPT_ROUNDS` mặc định 10); độ dài 8–72 ký tự; không bao giờ trả `passwordHash`.
- `passwordHash`, `totpSecret`, `totpPendingSecret` đặt `select: false`; chỉ lấy khi thực sự cần (`.select('+passwordHash')`).
- Token xác thực email / đặt lại mật khẩu: chuỗi random 32 byte (hex), chỉ lưu **SHA-256 hash** trong `authtokens`; hạn dùng: xác thực email 24 giờ, đặt lại mật khẩu 1 giờ; dùng một lần (`usedAt`), hết hạn bị TTL index dọn. `reset-password` thành công đặt `isVerified: true`, tăng `tokenVersion` (thu hồi mọi phiên cũ) và vô hiệu các token còn hiệu lực của user.
- `tokenVersion` (Number, mặc định 0): tăng khi đặt lại mật khẩu thành công hoặc khi liên kết Google với tài khoản chưa xác thực; `requireAuth` so khớp với payload JWT, lệch → `401`.
- TOTP cho Admin: 6 chữ số, chu kỳ 30 giây, cửa sổ ±1 bước (`otplib`); `setup` lưu `totpPendingSecret`, `enable` xác minh rồi chuyển thành `totpSecret` và xóa pending; chưa có API tắt TOTP. Khi Admin chưa bật TOTP chỉ được gọi `me`, `logout`, `totp/setup`, `totp/enable`.
- Google OAuth: kiểm tra `state` (cookie `oauthState`, 5 phút); email Google đã xác minh thì đánh dấu `isVerified: true`; tài khoản Google không cần `passwordHash`. **Chặn Google OAuth cho Admin** (không liên kết, không tạo phiên, redirect `/login?error=google`). Tìm thấy tài khoản cùng email chưa xác thực: liên kết `googleId`, xóa `passwordHash`, đặt `isVerified: true`, tăng `tokenVersion`, vô hiệu token xác thực/đặt lại còn hiệu lực. `GOOGLE_CALLBACK_URL` ở production dùng tên miền Vercel (`https://<ten-mien-vercel>/api/auth/google/callback`, đi qua rewrite `/api/*` → Render).
- Bật `mongoose.set('sanitizeFilter', true)`; dùng `mongoose.trusted()` cho toán tử do hệ thống tự tạo (`$text`, `$all`, `$facet`...). Kiểm tra ObjectId để tránh CastError.
- `helmet`, CORS whitelist, kiểm tra Origin cho request ghi dữ liệu, `pino` redact `req.headers.cookie`, `req.headers.authorization`, `password`, `token`, `totpSecret`; không log token/nội dung email.
- Upload ảnh: `multer` memory storage, tối đa 5MB, chỉ nhận 1 file field `image`; chỉ JPG/PNG/WebP, kiểm tra `mimetype` khớp magic bytes (JPEG `FF D8 FF`, PNG `89 50 4E 47 0D 0A 1A 0A`, WebP `RIFF....WEBP`); từ chối SVG/GIF/định dạng khác; không lưu file tạm/không giữ tên file gốc; đẩy Cloudinary thư mục `sharegame`, trả `secure_url`. **MVP không quét virus/malware và không thêm `sharp`**; lỗi Cloudinary → `500 "Lỗi hệ thống"`.
- Email: dev dùng Mailtrap SMTP (`nodemailer`), production dùng Brevo Transactional Email API qua HTTPS bằng `fetch`; gửi lỗi/thiếu cấu hình chỉ ghi log, vẫn trả `201`/`204` cho register/resend/forgot; chỉ vô hiệu token cũ **sau khi gửi mail thành công**; không log token/link đầy đủ/nội dung mail.
- Link tải: chỉ nhận `https://`, `sha256` đúng 64 ký tự hex (chuẩn hóa lowercase); từ chối `javascript:` và giao thức khác.
- Rate limit & `trust proxy`: đặt `app.set('trust proxy', TRUST_PROXY)` đúng số lớp proxy ở production để rate limit nhận đúng IP người dùng.
- Không lưu trữ file game; chỉ link tải hợp pháp. Xử lý takedown theo `api.md`.

## 7. Dữ liệu & MongoDB

- Chi tiết collection/index: xem `docs/database.md`. Mọi index phải được khai báo trong schema Mongoose và đồng bộ khi khởi động/khởi tạo.
- Truy vấn danh sách: dùng `select` (không trả `description` ở danh sách game) và `lean()`; phân trang bắt buộc; sắp xếp chỉ nhận giá trị trong whitelist.
- Tìm kiếm game: chuẩn hóa q (bỏ dấu, `đ → d`) thành token → khớp `titleSearch`; hỗ trợ toàn văn bằng text index `{ title, description }` (`default_language: "none"`), `$text` phải là stage đầu tiên, không đặt trong `$facet`.
- Không xóa thể loại đang có game (trừ game `removed`) → 409.
- Báo lỗi link: partial unique index trên `linkId` với `status: "pending"` để chặn trùng phiếu đang chờ.
- Xóa release: xóa kèm các `linkreports` của release đó (cascade ở service).
- Tạo/cập nhật dữ liệu bằng upsert khi cần chạy lại nhiều lần (seed, import, merge bookmark).

## 8. Quy ước Frontend

- Mọi trang/dữ liệu có đủ 3 trạng thái bắt buộc: **đang tải** (skeleton giữ đúng kích thước), **trống** (thông điệp + hành động), **lỗi** (thông báo + nút thử lại); ảnh bìa tỷ lệ cố định 16:9 để CLS ≤ 0,1.
- Responsive theo Mobile 375px và Desktop 1440px; nền tối, màu nhấn cam đỏ theo `wireframe.md`; hỗ trợ bàn phím (`Tab`, `Esc`, mũi tên) và focus rõ ràng; tabs đúng vai trò ARIA.
- Gọi API qua `src/api/http.ts` (relative `/api`, gửi cookie `credentials: 'include'`, ném lỗi có `status` + `message` + `errors`); dev proxy `/api` → `http://localhost:5000`; production Vercel rewrite `/api` → API Render.
- TanStack Query: query key thống nhất theo feature (ví dụ `['games', 'list', params]`, `['games', 'detail', slug]`); sau khi mutation thành công thì `invalidateQueries` đúng key; form dùng RHF + resolver Zod.
- Bookmark: khách lưu `localStorage` (bọc try/catch), đăng nhập thì gọi `POST /api/bookmarks/merge` rồi xóa localStorage; optimistic update và hoàn lại khi lỗi.
- Nội dung người dùng (bình luận, mô tả) chỉ hiển thị dạng văn bản, **không dùng `dangerouslySetInnerHTML`**.
- Route admin/yêu cầu đăng nhập bọc bằng `ProtectedRoute`; `React.lazy` + `ErrorBoundary`; mỗi trang có tiêu đề/mô tả.

## 9. Kiểm thử & Definition of Done

- **Unit test (Vitest):** hàm thuần như `normalize`, `compatibility`, tính toán hạn token.
- **Integration test (Supertest):** auth, phân quyền, game, bình luận, bookmark, báo lỗi trên **database test riêng** (`TEST_MONGODB_URI`); dọn dữ liệu giữa các test; chạy lại nhiều lần vẫn đạt. Bắt buộc kiểm tra: đăng ký kèm `role` → `400`; Google chặn Admin; liên kết Google tài khoản chưa xác thực xóa `passwordHash`; `reset-password` tăng `tokenVersion` làm token cũ `401`; tài khoản chưa xác thực vẫn bình luận/bookmark được; Admin chưa bật TOTP bị `403` ở API khác; gửi mail lỗi không làm hỏng response và không vô hiệu token cũ.
- **E2E (Playwright):** các luồng chính (tìm/tải game, đăng nhập, bình luận, admin đăng bài, xử lý báo lỗi).
- **Kiểm thử thủ công:** bảng trong `docs/test-thu-cong.md` (tạo ở việc T.1) gồm nhập sai, mất mạng, dữ liệu rỗng, hết phiên, sai quyền, gửi lặp.
- **KPI cần đạt:** API p95 < 300ms; LCP ≤ 2,5s; CLS ≤ 0,1; tìm kiếm < 1 giây; 100% link HTTPS + SHA-256 64 ký tự hex.
- **Một mã việc chỉ coi là Xong khi:** đúng phạm vi + validate đủ + có test liên quan + `npm run lint` và `npm run build` không lỗi + cập nhật tài liệu/trạng thái + không có secret trong code.

## 10. Git & quy trình

- Nhánh ổn định: `main` (luôn build/chạy được, không commit trực tiếp việc lớn).
- Nhánh làm việc: `feat/<Mã việc>-<mô-tả-ngắn>` (ví dụ `feat/1.BE3-dang-nhap`), `fix/...`, `docs/...`; xong thì mở PR rồi xóa nhánh.
- Commit: **mỗi mã việc 1 commit**, cú pháp `<Mã việc> <mô tả ngắn>` (ví dụ `1.BE3 đăng nhập`). Không commit `.env`, `node_modules/`, `dist/`, file rác.
- Không tự ý force-push/rewrite lịch sử; không commit thay người dùng khi chưa được yêu cầu.
- Trước khi merge: kiểm tra checklist DoD, không có xung đột, không lộ bí mật.

## 11. Biến môi trường (server) & Frontend

- `.env.example` được commit (chỉ tên biến, không có giá trị thật); `.env` bị ignore. `config/env.ts` kiểm tra bằng Zod; thiếu biến bắt buộc thì **dừng và báo rõ tên biến**, không in giá trị.
- Biến chính:

| Biến | Bắt buộc | Mặc định / Ghi chú |
|---|---|---|
| `NODE_ENV` | không | `development` \| `production` \| `test` (mặc định `development`) |
| `PORT` | không | `5000` |
| `MONGODB_URI` | **có** | Chuỗi kết nối MongoDB Atlas; kết nối xong mới mở cổng |
| `TEST_MONGODB_URI` | khi test | Database test riêng cho Supertest |
| `JWT_SECRET` | **có** | Tối thiểu 32 ký tự |
| `JWT_EXPIRES_IN` | không | `7d` |
| `TOTP_TOKEN_EXPIRES_IN` | không | `10m` |
| `BCRYPT_ROUNDS` | không | `10` |
| `CLIENT_URL` | không | `http://localhost:5173` (dev) / `https://<ten-mien-vercel>` (production); origin FE dùng cho CORS + redirect OAuth |
| `CORS_ORIGINS` | không | Danh sách origin cách nhau dấu phẩy (nếu cần thêm) |
| `TRUST_PROXY` | không | `0`; production đặt đúng số lớp proxy (Render thường là `1`) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | khi dùng upload | Bắt buộc để upload ảnh |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | khi dùng Google OAuth | Dev: `http://localhost:5000/api/auth/google/callback`; production: `https://<ten-mien-vercel>/api/auth/google/callback` (Vercel rewrite `/api/*` → Render) |
| `MAIL_FROM_EMAIL`, `MAIL_FROM_NAME` | khi gửi mail | Người gửi đã xác minh ở nhà cung cấp; `MAIL_FROM_NAME` mặc định `ShareGameWeb` |
| `MAILTRAP_HOST`, `MAILTRAP_PORT`, `MAILTRAP_USER`, `MAILTRAP_PASS` | khi dev | Mailtrap SMTP sandbox qua `nodemailer`; thiếu thì bỏ qua gửi và log cảnh báo (không log token) |
| `BREVO_API_KEY` | **có ở production** | Production gửi mail qua Brevo Transactional Email API (`https://api.brevo.com/v3/smtp/email`) bằng `fetch`; dev/test không cần |
| `ADMIN_USERNAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | khi chạy seed | Chỉ dùng cho `scripts/seed.ts`, không commit giá trị thật |

- **Frontend:** không cần `.env`; luôn gọi đường dẫn tương đối `/api` (dev Vite proxy → `http://localhost:5000`, production Vercel rewrite → API Render).

## 12. Quyết định đã chốt (Decision Log - 2027-01-01)

Các mục "ĐỀ XUẤT - chờ duyệt (G2.5)" trước đây đã được duyệt và đưa vào hợp đồng chính thức:

| # | Quyết định | Nơi áp dụng |
|---|---|---|
| 1 | Duyệt `GET /api/health` → `200 { data: { status: "ok" } }` | `api.md` |
| 2 | Duyệt API Admin xem game mọi trạng thái: `GET /api/admin/games`, `GET /api/admin/games/:id` | `api.md` |
| 3 | Duyệt `POST /api/bookmarks/merge` (tối đa 100 `gameIds`, gộp không trùng, trả danh sách bookmark hiện tại) | `api.md` |
| 4 | Duyệt auth mở rộng: verify email, resend, forgot/reset password (token băm, hết hạn, dùng một lần), Google OAuth (thêm `googleId`) | `api.md`, `database.md` |
| 5 | Duyệt TOTP cho Admin: thêm `totpPendingSecret`; login trả `requiresTotp` + cookie tạm `totpToken`; verify đổi sang cookie `token` | `api.md`, `database.md` |
| 6 | Duyệt Takedown: collection `takedowns` + `POST /api/takedowns`, `GET /api/takedowns`, `PATCH /api/takedowns/:id` | `api.md`, `database.md` |
| 7 | Duyệt index bổ sung: `games { status, createdAt }`, `games { status, title }`, `takedowns { status, createdAt }`, `authtokens` unique + TTL | `database.md` |
| 8 | Duyệt `authtokens` là collection chính thức trong MVP (không còn là đề xuất) | `database.md` |
| 9 | Người dùng chưa xác thực email vẫn đăng nhập được; FE hiển thị nhắc xác thực; Google OAuth đánh dấu đã xác thực | `api.md`, `user-flow.md` |
| 10 | Xóa bình luận = ẩn mềm (`isHidden: true`); Admin được ẩn bình luận của người khác; GET bỏ qua bình luận ẩn và nhánh con | `api.md`, `database.md` |
| 11 | Slug thể loại do server tự sinh từ tên; xóa thể loại đang có game (trừ game `removed`) trả 409 | `api.md` |
| 12 | `POST /api/reports` trùng phiếu `pending` cùng `linkId` trả 409; xử lý phiếu chỉ từ `pending`, khác trả 409 | `api.md` |
| 13 | Phân quyền MVP: `user`, `admin`; `uploader`, `moderator`, duyệt bài, `AuditLog` thuộc Giai đoạn 2 | `mvp.md`, `tinh-nang.md` |
| 14 | Không thêm gì ngoài phạm vi MVP trước khi hoàn tất và triển khai xong MVP | `mvp.md` |
| 15 | Đăng ký gửi kèm `role` (field lạ) bị từ chối `400`; đăng ký hợp lệ luôn tạo `role: 'user'` | `api.md`, `lo-trinh.xlsx` |
| 16 | Chặn Google OAuth cho tài khoản Admin; tài khoản cùng email chưa xác thực khi đăng nhập Google thì liên kết, xóa `passwordHash`, đặt `isVerified: true`, tăng `tokenVersion`, vô hiệu token cũ | `api.md`, `database.md` |
| 17 | Quản lý người dùng (khóa/mở, đổi vai trò) chuyển sang Giai đoạn 2, không có API trong MVP | `muc-tieu.md`, `mvp.md`, `tinh-nang.md` |
| 18 | Tài khoản chưa xác thực vẫn đủ quyền `user`; `reset-password` đặt `isVerified: true`; `requireAuth` đọc lại user từ DB và kiểm tra `tokenVersion` | `api.md`, `database.md`, `tinh-nang.md` |
| 19 | MVP không quét virus/malware; upload chỉ kiểm tra ảnh (MIME + magic bytes + 5MB), không thêm `sharp` | `api.md`, `mvp.md`, `kien-truc.md` |
| 20 | Email: dev dùng Mailtrap SMTP, production dùng Brevo API HTTPS bằng `fetch`; gửi lỗi chỉ log, vẫn trả 201/204, không vô hiệu token cũ khi gửi lỗi | `api.md`, `AI_CONTEXT.md`, `kien-truc.md` |
| 21 | Admin chưa bật TOTP chỉ được gọi `me`, `logout`, `totp/setup`, `totp/enable` (API khác `403`); thêm `tokenVersion`; thứ tự middleware `rateLimit → auth → validate` | `api.md`, `database.md`, `kien-truc.md` |
| 22 | `GOOGLE_CALLBACK_URL` ở production dùng tên miền Vercel (rewrite `/api/*` → Render) | `AI_CONTEXT.md`, `kien-truc.md` |
