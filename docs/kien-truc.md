# BẢN ĐỒ KIẾN TRÚC (ARCHITECTURE MAP)

> Tài liệu mô tả kiến trúc tổng thể, cấu trúc thư mục, luồng xử lý chính và triển khai của dự án.
> Quy ước chi tiết: `docs/AI_CONTEXT.md`. Hợp đồng API: `docs/api.md`. Dữ liệu: `docs/database.md`.

## 1. Sơ đồ hệ thống tổng quan

```mermaid
flowchart LR
    subgraph Browser["Trình duyệt"]
        UI["React SPA (Vite + TypeScript)"]
        Query["TanStack Query"]
        LS["localStorage (bookmark khách)"]
    end

    subgraph Server["Express 5 API (Render)"]
        MW["Middleware: helmet, cors, pino, validate, auth, rateLimit"]
        SVC["Controller -> Service -> Model"]
    end

    subgraph External["Dịch vụ ngoài"]
        DB[("MongoDB Atlas")]
        CDN["Cloudinary (ảnh bìa, screenshot)"]
        MAIL["Dịch vụ email: Mailtrap SMTP (dev) / Brevo API HTTPS (production)"]
        Google["Google OAuth"]
    end

    UI --> Query
    UI -. đọc/ghi .-> LS
    Query -->|"HTTPS /api (cookie httpOnly)"| MW
    MW --> SVC
    SVC -->|Mongoose| DB
    SVC -->|upload ảnh| CDN
    SVC -->|gửi mail (dev SMTP, production fetch HTTPS)| MAIL
    UI -->|chuyển hướng đăng nhập| Google
    Google -->|callback /api/auth/google/callback| Server
```

- **Frontend tĩnh** (Vercel): React SPA, gọi API qua đường dẫn tương đối `/api`; production dùng rewrite `/api/*` → API Render, mọi route khác trả `index.html`.
- **Backend** (Render): Express 5, chỉ mở cổng sau khi kết nối MongoDB thành công; mọi trạng thái đều đi qua một pipeline middleware thống nhất.
- **Không lưu file game**: hệ thống chỉ quản lý metadata, phiên bản và link tải HTTPS + SHA-256.

## 2. Pipeline xử lý request (Backend)

```mermaid
flowchart TD
    A["Request /api/..."] --> B["helmet (security headers)"]
    B --> C["cors + kiểm tra Origin (request ghi dữ liệu)"]
    C --> D["pino-http (redact cookie / authorization)"]
    D --> E["express.json + cookie-parser"]
    E --> F["Mongoose sanitizeFilter"]
    F --> G["rateLimit theo IP (nếu có)"]
    G --> I["requireAuth / requireRole (route cần đăng nhập; đọc user DB + tokenVersion)"]
    I --> G2["rateLimit theo user (nếu có, ngay sau requireAuth)"]
    G2 --> H["validate (Zod, strict) -> res.locals.body/params/query"]
    G -->|"Route công khai"| H
    H --> J["route -> controller -> service -> model"]
    J --> K["Response thành công { data } hoặc { data, meta }"]
    J -. "ném AppError / lỗi" .-> L["error middleware -> { message, errors? }"]
    K --> M["pino ghi log request"]
```

**Thứ tự đăng ký middleware trong `src/app.ts`:**
1. `helmet()`
2. `cors({ origin: whitelist, credentials: true })` + middleware kiểm tra Origin cho `POST/PUT/PATCH/DELETE`
3. `pinoHttp({ redact: [...] })`
4. `express.json({ limit: '1mb' })`, `cookieParser()`
5. `mongoose.set('sanitizeFilter', true)` (đặt một lần trong `config/db.ts`)
6. Các router `/api/*` — thứ tự middleware chuẩn: `rateLimit` (IP) → `requireAuth` (+ `requireRole`) → `rateLimit` (theo user, nếu có) → `validate` → controller; route công khai: `rateLimit` → `validate` → controller
7. `notFound` → 404 `{ message: "Không tìm thấy đường dẫn" }`
8. `errorHandler` cuối cùng: chuẩn hóa lỗi Zod/Mongoose/AppError, ẩn chi tiết lỗi 500.

**Trách nhiệm từng lớp:**

| Lớp | Trách nhiệm | Không làm |
|---|---|---|
| `route` | Khai báo method/path, gắn middleware đúng thứ tự: `rateLimit` (IP) → `requireAuth` (+ `requireRole`, kiểm tra `tokenVersion` và giới hạn Admin chưa bật TOTP) → `rateLimit` (user, nếu có) → `validate` → controller | Không viết nghiệp vụ, không truy vấn DB |
| `controller` | Đọc `res.locals`, gọi service, trả status + body theo chuẩn | Không gọi model trực tiếp, không chứa điều kiện nghiệp vụ phức tạp |
| `service` | Nghiệp vụ, truy vấn Mongoose, transaction/upsert, gọi `mail.service.ts`, ném `AppError` | Không đụng `req`/`res` |
| `model` | Schema, ràng buộc, index, hook (`pre('save')` cập nhật `titleSearch`), phương thức instance | Không gọi service khác |
| `validator` | Zod schema cho body/params/query; `.strict()` | Không chứa logic nghiệp vụ |
| `middleware` | `validate`, `auth` (`requireAuth` đọc user DB + `tokenVersion`, `requireRole`, `requireTotpEnabled`), `rateLimit`, `error` | Không chứa nghiệp vụ riêng của module |
| `utils` | Hàm thuần: `normalize`, `slug`, `token`, `cookie`, `AppError` | Không truy cập `req`/`res`, không gọi mạng |
| `services/mail.service.ts` | Gửi email: dev Mailtrap SMTP (`nodemailer`), production Brevo API HTTPS (`fetch`); gửi lỗi chỉ log, không ném lỗi làm hỏng request | Không log token/nội dung mail, không chứa nghiệp vụ auth |

## 3. Cấu trúc thư mục Backend (`server/`)

```text
server/
├── package.json
├── tsconfig.json
├── eslint.config.js
├── .prettierrc
├── .env.example
└── src/
    ├── app.ts                      # Khởi tạo Express, middleware, router, error handler
    ├── server.ts                   # Kết nối DB rồi mới listen cổng
    ├── config/
    │   ├── env.ts                  # Kiểm tra env bằng Zod, dừng nếu thiếu biến bắt buộc
    │   ├── db.ts                   # Kết nối Mongoose, sanitizeFilter
    │   └── cloudinary.ts           # Cấu hình Cloudinary
    ├── models/
    │   ├── User.ts
    │   ├── Genre.ts
    │   ├── Game.ts
    │   ├── Comment.ts
    │   ├── Bookmark.ts
    │   ├── Release.ts
    │   ├── LinkReport.ts
    │   ├── Takedown.ts
    │   ├── AuthToken.ts
    │   └── Hardware.ts             # Giai đoạn 2
    ├── validators/
    │   ├── common.validator.ts     # ObjectId, phân trang, URL https, sha256, ngày
    │   ├── auth.validator.ts
    │   ├── game.validator.ts
    │   ├── genre.validator.ts
    │   ├── comment.validator.ts
    │   ├── bookmark.validator.ts
    │   ├── release.validator.ts
    │   ├── report.validator.ts
    │   └── takedown.validator.ts
    ├── middlewares/
    │   ├── auth.ts                 # requireAuth (JWT + user DB + tokenVersion), requireRole, requireTotpEnabled, optionalAuth
    │   ├── validate.ts             # Zod -> res.locals.body/params/query
    │   ├── rateLimit.ts            # express-rate-limit theo bảng ở api.md (IP trước auth; user sau auth)
    │   └── error.ts                # notFound + errorHandler tập trung
    ├── routes/
    │   ├── health.route.ts         # GET /api/health
    │   ├── auth.route.ts           # /api/auth/*
    │   ├── game.route.ts           # /api/games/*
    │   ├── adminGame.route.ts      # /api/admin/games/*
    │   ├── genre.route.ts          # /api/genres
    │   ├── upload.route.ts         # POST /api/uploads
    │   ├── comment.route.ts        # /api/games/:id/comments, /api/comments/:id
    │   ├── bookmark.route.ts       # /api/bookmarks/*
    │   ├── release.route.ts        # /api/games/:id/releases, /api/releases/:id
    │   ├── report.route.ts         # /api/reports
    │   ├── takedown.route.ts       # /api/takedowns
    │   └── hardware.route.ts       # Giai đoạn 2
    ├── controllers/                # <module>.controller.ts
    ├── services/                   # <module>.service.ts, totp.service.ts, mail.service.ts, compatibility.ts (GĐ2)
    ├── utils/
    │   ├── AppError.ts
    │   ├── normalize.ts            # bỏ dấu tiếng Việt, đ -> d, tách token
    │   ├── slug.ts
    │   ├── token.ts                # sinh/đếm hash token xác thực
    │   └── cookie.ts               # set/clear cookie token, totpToken, oauthState
    └── scripts/
        ├── seed.ts                 # Upsert Admin + thể loại mặc định
        ├── backfillTitleSearch.ts  # Cập nhật titleSearch cho game cũ
        └── importHardware.ts       # Giai đoạn 2
tests/
├── unit/                           # Vitest: normalize, token, compatibility
└── integration/                    # Supertest: auth, quyền, game, comment, bookmark, report
```

**Thứ tự khai báo route quan trọng:** `/api/games/featured` và `/api/games/suggest` phải đặt **trước** `/api/games/:slug`; `/api/games/:id/comments` và `/api/games/:id/releases` đặt trước hoặc tách router riêng để không bị route `:slug` nuốt.

## 4. Cấu trúc thư mục Frontend (`client/`)

```text
client/
├── package.json
├── vite.config.ts                  # proxy /api -> http://localhost:5000
├── tsconfig.json
├── eslint.config.js
├── .prettierrc
├── index.html
└── src/
    ├── main.tsx                    # QueryClientProvider, BrowserRouter
    ├── App.tsx                     # Khai báo route, React.lazy, ErrorBoundary
    ├── index.css                   # Biến màu tối + cam đỏ, Tailwind
    ├── api/
    │   └── http.ts                 # Fetch chung: credentials include, parse lỗi { message, errors }
    ├── components/
    │   ├── Layout.tsx
    │   ├── Header.tsx
    │   ├── Footer.tsx
    │   ├── GenreBar.tsx
    │   ├── GameCard.tsx
    │   ├── FeaturedList.tsx
    │   ├── Skeleton.tsx
    │   ├── Gallery.tsx
    │   ├── CommandPalette.tsx
    │   ├── ProtectedRoute.tsx
    │   ├── ErrorBoundary.tsx
    │   └── Pagination.tsx
    ├── hooks/
    │   └── useDebounce.ts
    ├── features/
    │   ├── auth/                   # api.ts, hooks.ts (useAuth), schemas.ts, components/
    │   ├── games/                  # api.ts, hooks.ts, tabs/ (Overview, Requirements, Gallery, Download, Comments)
    │   ├── comments/               # api.ts, hooks.ts, components/
    │   ├── bookmarks/              # api.ts, hooks.ts, localStorage.ts
    │   ├── releases/               # api.ts, hooks.ts, DownloadTab.tsx
    │   ├── reports/                # api.ts, hooks.ts
    │   ├── takedowns/              # api.ts, hooks.ts, schemas.ts
    │   └── admin/                  # api.ts, hooks.ts cho quản trị
    ├── pages/
    │   ├── HomePage.tsx
    │   ├── SearchPage.tsx
    │   ├── GameDetailPage.tsx
    │   ├── BookmarksPage.tsx
    │   ├── LoginPage.tsx
    │   ├── RegisterPage.tsx
    │   ├── TotpPage.tsx
    │   ├── VerifyEmailPage.tsx
    │   ├── ForgotPasswordPage.tsx
    │   ├── ResetPasswordPage.tsx
    │   ├── NotFoundPage.tsx
    │   ├── legal/                  # TakedownPage.tsx, TermsPage.tsx, PrivacyPage.tsx
    │   └── admin/                  # GameList.tsx, GameForm.tsx, Genres.tsx, Releases.tsx, Reports.tsx, Takedowns.tsx, Security.tsx
    ├── types/
    └── utils/
```

### Bản đồ route Frontend

| Route | Trang | Quyền | Ghi chú |
|---|---|---|---|
| `/` | `HomePage` | Công khai | GenreBar, FeaturedList, lưới game + phân trang, quick search Ctrl+K |
| `/search` | `SearchPage` | Công khai | Bộ lọc trên URL: `?q&genre&sort&page` |
| `/games/:slug` | `GameDetailPage` | Công khai | 5 tab qua `?tab=overview\|requirements\|gallery\|download\|comments` |
| `/bookmarks` | `BookmarksPage` | Công khai (khách dùng localStorage; đăng nhập dùng server) | Danh sách game yêu thích |
| `/login` | `LoginPage` | Công khai | Có nút Google, quên mật khẩu, đăng ký |
| `/login/2fa` | `TotpPage` | Cần cookie `totpToken` | Nhập mã 6 số sau bước mật khẩu của Admin |
| `/register` | `RegisterPage` | Công khai | Đăng ký tài khoản |
| `/verify-email` | `VerifyEmailPage` | Công khai | Nhận `?token=` từ email |
| `/forgot-password` | `ForgotPasswordPage` | Công khai | Gửi email đặt lại mật khẩu |
| `/reset-password` | `ResetPasswordPage` | Công khai | Nhận `?token=`, nhập mật khẩu mới |
| `/legal/takedown` | `TakedownPage` | Công khai | Form gửi yêu cầu gỡ nội dung |
| `/legal/terms`, `/legal/privacy` | `TermsPage`, `PrivacyPage` | Công khai | Khung trang pháp lý |
| `/admin` | Chuyển hướng `/admin/games` | Admin | Bố cục Admin Dashboard |
| `/admin/games` | `admin/GameList.tsx` | Admin | Mọi trạng thái, lọc theo status, tìm kiếm |
| `/admin/games/new` | `admin/GameForm.tsx` | Admin | Tạo game + upload ảnh |
| `/admin/games/:id/edit` | `admin/GameForm.tsx` | Admin | Sửa game mọi trạng thái |
| `/admin/games/:id/releases` | `admin/Releases.tsx` | Admin | Quản lý phiên bản & link tải của game |
| `/admin/genres` | `admin/Genres.tsx` | Admin | Thêm/sửa/xóa thể loại |
| `/admin/reports` | `admin/Reports.tsx` | Admin | Xử lý phiếu báo lỗi link |
| `/admin/takedowns` | `admin/Takedowns.tsx` | Admin | Xử lý yêu cầu gỡ nội dung |
| `/admin/security` | `admin/Security.tsx` | Admin | Thiết lập/bật TOTP 2 lớp |
| `*` | `NotFoundPage` | Công khai | 404 + nút về trang chủ |

**Quy ước dữ liệu phía FE:**
- `src/api/http.ts`: hàm `http<T>(path, options)` gửi `credentials: 'include'`; nếu `!res.ok` ném `ApiError { status, message, errors }`; với `204` trả `undefined`.
- Query key theo feature: `['games', 'list', params]`, `['games', 'featured']`, `['games', 'detail', slug]`, `['games', 'suggest', q]`, `['genres']`, `['comments', gameId, page]`, `['bookmarks']`, `['releases', gameId]`, `['admin', 'games', params]`, `['admin', 'reports', params]`, `['admin', 'takedowns', params]`, `['auth', 'me']`.
- Sau mutation: `invalidateQueries` đúng key liên quan (ví dụ lưu game → `['admin', 'games']` + `['games']`; comment → `['comments', gameId]`).
- Auth state: hook `useAuth` gọi `GET /api/auth/me`; trạng thái đăng nhập lấy từ cookie httpOnly (không lưu JWT trong localStorage).
- Bookmark khách: `localStorage` key `bookmarks_guest` (mảng slug/id game); đăng nhập → `POST /api/bookmarks/merge` → xóa key.

## 5. Các luồng xử lý chính

### 5.1. Đăng nhập thường & TOTP của Admin

```mermaid
sequenceDiagram
    participant U as Người dùng
    participant FE as React SPA
    participant API as Express API
    participant DB as MongoDB
    U->>FE: Nhập email + mật khẩu
    FE->>API: POST /api/auth/login
    API->>DB: Tìm user theo email (+passwordHash)
    API->>API: So sánh bcrypt
    alt Sai thông tin
        API-->>FE: 401 { message: "Email hoặc mật khẩu không đúng" }
    else Admin đã bật TOTP
        API-->>FE: 200 { data: { requiresTotp: true } } + cookie totpToken (10 phút)
        U->>FE: Nhập mã 6 số
        FE->>API: POST /api/auth/totp/verify
        API->>API: Xác minh mã với totpSecret của user trong totpToken, kiểm tra tokenVersion
        API-->>FE: 200 user + cookie token (7 ngày, payload có tokenVersion), xóa totpToken
    else Admin chưa bật TOTP
        API-->>FE: 200 UserPublic (totpEnabled=false) + cookie token; chỉ gọi được me/logout/totp/setup/totp/enable, API khác 403
        U->>FE: Vào /admin/security, setup + enable TOTP
    else User thường (kể cả chưa xác thực email)
        API-->>FE: 200 UserPublic + cookie token (7 ngày, payload có tokenVersion)
    end
```

- Google OAuth chỉ dùng cho tài khoản `user`; callback gặp tài khoản `admin` (theo `googleId` hoặc `email`) → chuyển hướng `/login?error=google`, không tạo phiên. Tài khoản cùng email chưa xác thực được liên kết: xóa `passwordHash`, `isVerified: true`, tăng `tokenVersion`, vô hiệu token cũ.

### 5.2. Đăng ký, xác thực email & quên mật khẩu

```mermaid
flowchart TD
    A["POST /api/auth/register"] --> B["Tạo user role=user, isVerified=false"]
    B --> C["Sinh token random, lưu SHA-256 vào authtokens (hạn 24h)"]
    C --> D["Gửi email chứa link /verify-email?token=... (Mailtrap dev / Brevo fetch production); lỗi gửi chỉ log"]
    D --> E["Người dùng bấm link"]
    E --> F["POST /api/auth/verify-email { token }"]
    F -->|"Hợp lệ, chưa dùng, chưa hết hạn"| G["isVerified=true, usedAt=now -> 204"]
    F -->|"Sai / hết hạn / đã dùng"| H["400 thông báo liên kết không hợp lệ"]
    I["POST /api/auth/forgot-password { email }"] --> J["Luôn trả 204"]
    J --> K["Nếu email tồn tại: tạo token reset (hạn 1h) + gửi mail"]
    K --> L["POST /api/auth/reset-password { token, password }"]
    L -->|"Hợp lệ"| M["Cập nhật passwordHash, isVerified=true, tokenVersion++, usedAt=now, vô hiệu token cũ -> 204"]
    L -->|"Sai / hết hạn / đã dùng"| N["400 thông báo liên kết không hợp lệ"]
```

- `resend-verification` và `forgot-password`: gửi mail lỗi/thiếu cấu hình → chỉ log, vẫn trả `204`, **không vô hiệu token cũ**; chỉ vô hiệu token cũ sau khi gửi thành công.
- Liên kết Google với tài khoản chưa xác thực cũng xóa `passwordHash`, `isVerified: true`, tăng `tokenVersion`, vô hiệu token cũ (xem 5.1).

### 5.3. Tìm kiếm, gợi ý & phân trang game

```mermaid
flowchart LR
    A["q đầu vào"] --> B["normalize: lowercase, bỏ dấu, đ -> d, tách token"]
    B --> C["Khớp titleSearch $all tokens (index multikey)"]
    B --> D["Hỗ trợ toàn văn: $text ở stage đầu (title + description)"]
    C --> E["Lọc status=published, genre, sort trong whitelist"]
    D --> E
    E --> F["$facet: data (skip/limit + select) + total"]
    F --> G["{ data, meta: { page, limit, total } }"]
    H["GET /api/games/suggest?q"] --> B
    B --> I["Regex đầu từ đã escape, tối đa 8 game published"]
```

- `titleSearch` là mảng token đã chuẩn hóa của `title`, được cập nhật tự động khi tạo/sửa game; script `backfillTitleSearch.ts` xử lý dữ liệu cũ.
- `q` cho danh sách: nếu có token thì điều kiện tìm kiếm nằm ở stage `$match` đầu tiên; `$text` không đặt trong `$facet`. Kết quả luôn phân trang và không trả `description`.
- Gợi ý nhanh (FE): `CommandPalette` mở bằng `Ctrl+K` / `Cmd+K`, debounce 300ms, gọi `/api/games/suggest?q=`, tắt lọc phía client của `cmdk`.

### 5.4. Bookmark khách → tài khoản

```mermaid
sequenceDiagram
    participant K as Khách
    participant FE as React SPA
    participant LS as localStorage
    participant API as Express API
    K->>FE: Bấm Yêu thích trên game
    FE->>LS: Lưu/ xóa gameId (try/catch)
    K->>FE: Đăng nhập thành công
    FE->>API: POST /api/bookmarks/merge { gameIds: [...] } (tối đa 100)
    API->>API: Lọc id hợp lệ + game published, upsert không trùng
    API-->>FE: 200 { data: [Game card] }
    FE->>LS: Xóa key bookmarks_guest
    FE->>FE: invalidate ['bookmarks']
```

### 5.5. Upload ảnh (Admin)

```mermaid
sequenceDiagram
    participant A as Admin
    participant FE as GameForm
    participant API as POST /api/uploads
    participant CDN as Cloudinary
    A->>FE: Chọn ảnh bìa / screenshot
    FE->>API: multipart/form-data field "image" (1 file)
    API->>API: requireAuth + requireRole admin (Admin phải bật TOTP), multer memory (<= 5MB)
    API->>API: Chỉ kiểm tra ảnh: MIME + magic bytes (JPEG/PNG/WebP); từ chối SVG/GIF; KHÔNG quét virus, KHÔNG dùng sharp
    API->>CDN: upload_stream từ buffer (folder sharegame), không lưu file tạm/tên gốc
    CDN-->>API: secure_url
    API-->>FE: 201 { data: { url } }
    CDN-->>API: lỗi/timeout -> 500 "Lỗi hệ thống" (ghi log)
```

## 6. Quan hệ dữ liệu (tóm tắt)

```mermaid
erDiagram
    USERS ||--o{ COMMENTS : "viết"
    USERS ||--o{ BOOKMARKS : "lưu"
    USERS ||--o{ AUTHTOKENS : "sở hữu"
    GAMES ||--o{ COMMENTS : "có bình luận"
    GAMES ||--o{ BOOKMARKS : "được lưu"
    GAMES ||--o{ RELEASES : "có phiên bản"
    GAMES ||--o{ TAKEDOWNS : "bị yêu cầu gỡ"
    GAMES }o--o{ GENRES : "thuộc thể loại"
    RELEASES ||--o{ LINKREPORTS : "link bị báo lỗi"
    COMMENTS ||--o{ COMMENTS : "parentId (tối đa 3 cấp)"
```

- `games.genres` là mảng ObjectId tham chiếu `genres`; `games.requirements.minimum/recommended.cpuId/gpuId` tham chiếu `hardwares` (Giai đoạn 2).
- `linkreports` tham chiếu mềm tới `releases` và `linkId` (subdocument `_id` trong `releases.links`).
- Chi tiết trường, ràng buộc, index: `docs/database.md`.

## 7. Triển khai (Deployment)

| Môi trường | Frontend | Backend | Ghi chú |
|---|---|---|---|
| Local dev | `npm run dev` (Vite, cổng 5173) | `npm run dev` (Express, cổng 5000, `tsx watch`) | Vite proxy `/api` → `http://localhost:5000`; `.env` local |
| Test | — | Vitest + Supertest, DB `TEST_MONGODB_URI` | Dọn DB test trước/sau mỗi lần chạy |
| Production | Vercel (SPA) | Render (Web Service) | Vercel rewrite `/api/*` → API Render, còn lại → `/index.html`; `NODE_ENV=production`, `TRUST_PROXY` đúng số lớp proxy; cookie `secure` |

- **Biến môi trường & kiểm tra:** xem bảng ở `docs/AI_CONTEXT.md` mục 11. Thiếu biến bắt buộc thì server dừng ngay và nêu tên biến. Production dùng `GOOGLE_CALLBACK_URL=https://<ten-mien-vercel>/api/auth/google/callback` (Vercel rewrite `/api/*` → Render), `CLIENT_URL=https://<ten-mien-vercel>`, `BREVO_API_KEY`; dev dùng Mailtrap SMTP (`MAILTRAP_*`), Google callback `http://localhost:5000/api/auth/google/callback`.
- **Quy trình deploy:** push `main` → Render build/start (`npm run build && npm start`) → Vercel build FE; kiểm tra `GET /api/health` trả `{ data: { status: "ok" } }`.
- **Vận hành:** log pino (không log secret); sao lưu Atlas định kỳ; hướng dẫn hotfix/rollback/sao lưu ghi ở `docs/van-hanh.md` (việc O.1).
- **Bảo mật production:** HTTPS bắt buộc, cookie `secure`, CORS whitelist đúng domain, giới hạn rate limit nhận đúng IP sau proxy.

## 8. Hiệu năng & chất lượng theo KPI

| KPI | Biện pháp kiến trúc |
|---|---|
| API p95 < 300ms | Index đúng theo `database.md`; `lean()` + `select`; phân trang bắt buộc; `$facet` một lượt truy vấn; cache TanStack Query phía FE |
| LCP ≤ 2,5s, CLS ≤ 0,1 | Ảnh bìa 16:9 cố định + skeleton; lazy load ảnh/thư viện; `React.lazy` chia route; font/ảnh tối ưu; tránh layout shift khi tải |
| Tìm kiếm < 1 giây | `titleSearch` multikey index + text index; gợi ý debounce 300ms, tối đa 8 kết quả; regex escape |
| 100% link HTTPS + SHA-256 | Zod validate ngay ở validator/service; chuẩn hóa sha256 lowercase 64 hex; từ chối giao thức khác |
| Bảo mật | httpOnly cookie, bcrypt, token băm một lần, TOTP Admin, rate limit, helmet, CORS/Origin, sanitizeFilter, redact log |

## 9. Quyết định kiến trúc (ADR ngắn)

| Quyết định | Lý do |
|---|---|
| JWT trong cookie `httpOnly` thay vì localStorage | Giảm rủi ro XSS đánh cắp token; FE không cần lưu JWT |
| Phân lớp route → controller → service → model | Tách nghiệp vụ khỏi HTTP, dễ test và bảo trì |
| `titleSearch` + text index | Tìm tiếng Việt không dấu nhanh, đúng KPI < 1 giây; `$text` hỗ trợ toàn văn |
| Ẩn mềm game (`removed`) và bình luận (`isHidden`) | Giữ dữ liệu tham chiếu (release, report, cây comment), tránh mồ côi |
| Một `AppError` + error middleware tập trung | Mọi lỗi trả cùng format `{ message, errors? }` |
| TanStack Query + URL state | Không cần thư viện global state; bộ lọc/tab chia sẻ được qua link, nút Back hoạt động đúng |
| Auth token lưu hash SHA-256 trong `authtokens` | Lộ DB cũng không dùng lại được token xác thực/đặt lại mật khẩu |
| `requireAuth` đọc user từ DB + `tokenVersion` | Thu hồi quyền/phiên ngay khi đổi mật khẩu hoặc liên kết Google tài khoản chưa xác thực, không tin `role` cũ trong JWT |
| Chặn Google OAuth cho Admin | Admin chỉ đăng nhập mật khẩu + TOTP, tránh vượt qua 2 lớp |
| Brevo API HTTPS bằng `fetch` ở production | Render thường chặn SMTP; không cần thêm thư viện, dev vẫn dùng Mailtrap SMTP qua `nodemailer` |
| Upload chỉ kiểm tra ảnh bằng magic bytes, không quét virus | Hệ thống không nhận file game; ảnh do Admin upload; không thêm `sharp`/ClamAV trong MVP |
| Thứ tự middleware `rateLimit → auth → validate` | Chặn spam trước khi xử lý, xác thực trước khi validate dữ liệu nhạy cảm, rate limit theo user đặt ngay sau auth |
