# LUỒNG NGƯỜI DÙNG CHÍNH (USER FLOWS)

> Luồng chi tiết theo màn hình: `docs/wireframe.md`; hợp đồng API: `docs/api.md`; phân quyền: `docs/tinh-nang.md`.

## 1. Luồng Khách tìm và tải game

```mermaid
flowchart TD
    A["Trang chủ"] --> B{"Tìm kiếm nhanh Ctrl+K / Cmd+K hoặc lọc thể loại"}
    B -->|"Gợi ý nhanh"| C["Chọn game trong CommandPalette"]
    B -->|"Tìm / lọc trên SearchPage"| D["Trang kết quả / Danh sách game"]
    D --> E["Trang chi tiết game theo slug"]
    C --> E
    E --> F{"Game tồn tại và published?"}
    F -->|"Không"| G["Trang 404 - Không tìm thấy game"]
    F -->|"Có"| H["Chuyển sang tab Tải về ?tab=download"]
    H --> I{"Kiểm tra trạng thái link"}
    I -->|"Link sống"| J["Mở link tải HTTPS và đối chiếu SHA-256"]
    I -->|"Link chết / Lỗi"| K["Nhấn nút Báo lỗi link"]
    K --> L["Nhập lý do và gửi POST /api/reports"]
    L -->|"Hợp lệ"| M["Khóa nút báo lỗi, tạo phiếu Pending, hiện thông báo"]
    L -->|"Trùng phiếu pending (409)"| N["Báo link đã có phiếu đang chờ xử lý"]
    L -->|"Gửi quá nhanh (429)"| O["Hiển thị cảnh báo giới hạn và chờ"]
```

## 2. Luồng Đăng ký, xác thực email & Đăng nhập

```mermaid
flowchart TD
    A["Mở RegisterPage"] --> B["Nhập username, email, password"]
    B --> C{"Validate Zod phía FE + BE (gửi kèm role bị 400)"}
    C -->|"Sai / có role"| D["Báo lỗi 400 theo từng trường, không tạo tài khoản"]
    C -->|"Hợp lệ"| E["Tạo user role=user, isVerified=false -> 201"]
    E --> F["Gửi email xác thực có token dùng một lần (Mailtrap dev / Brevo fetch production); gửi lỗi chỉ log, vẫn 201"]
    F --> G["Người dùng bấm link /verify-email?token=..."]
    G -->|"Token hợp lệ"| H["isVerified=true, dùng một lần -> 204"]
    G -->|"Token sai / hết hạn / đã dùng"| I["Báo 400: liên kết không hợp lệ hoặc đã hết hạn"]
    H --> J["LoginPage"]
    K["Nhập email + password"] --> J
    J --> L["POST /api/auth/login"]
    L -->|"Sai thông tin"| M["Báo 401: Email hoặc mật khẩu không đúng"]
    L -->|"Đúng, user thường (kể cả chưa xác thực)"| N["Set cookie token httpOnly; đủ quyền user -> vào ứng dụng"]
    L -->|"Đúng, Admin đã bật TOTP"| O["Set cookie totpToken + requiresTotp: true"]
    O --> P["TotpPage nhập mã 6 số"]
    P --> Q["POST /api/auth/totp/verify"]
    Q -->|"Đúng"| R["Set cookie token, xóa totpToken -> vào Admin"]
    Q -->|"Sai / hết hạn"| S["Báo 401 hoặc 400 và cho nhập lại"]
    L -->|"Đúng, Admin chưa bật TOTP"| T1["Set cookie token, totpEnabled=false"]
    T1 --> T2["Chuyển /admin/security; chỉ gọi được me, logout, totp/setup, totp/enable; API khác 403"]
    T2 --> T3["totp/setup lấy otpauthUrl -> totp/enable nhập mã 6 số"]
    T3 --> T4["Đã bật TOTP; phiên hiện tại dùng tiếp cookie token, lần đăng nhập sau qua TOTP"]
    T["Nhấn Đăng nhập bằng Google"] --> U["GET /api/auth/google -> Google callback"]
    U --> V{"Tài khoản Admin?"}
    V -->|"Có (theo googleId hoặc email)"| V1["Chặn: redirect /login?error=google, không set cookie"]
    V -->|"Không, email trùng tài khoản chưa xác thực"| V2["Liên kết googleId, xóa passwordHash, isVerified=true, tokenVersion++, vô hiệu token cũ"]
    V -->|"Không, đã xác thực hoặc tạo mới"| V3["Liên kết/tạo user role=user, isVerified=true"]
    V2 --> V4["Set cookie token"]
    V3 --> V4
    V4 --> N
    N --> W["Đăng nhập thành công"]
```

> Ghi chú: `resend-verification` khi gửi mail lỗi thì chỉ ghi log, giữ nguyên token cũ (chỉ vô hiệu token cũ sau khi gửi thành công) và vẫn trả `204`.

## 3. Luồng Quên mật khẩu & Đặt lại mật khẩu

```mermaid
flowchart TD
    A["ForgotPasswordPage: nhập email"] --> B["POST /api/auth/forgot-password"]
    B --> C["Luôn trả 204, không lộ email có tồn tại hay không"]
    C --> D["Nếu email tồn tại: tạo token reset hạn 1 giờ + gửi mail (gửi lỗi chỉ log, không vô hiệu token cũ)"]
    D --> E["Người dùng mở link /reset-password?token=..."]
    E --> F["Nhập mật khẩu mới (8-72 ký tự)"]
    F --> G["POST /api/auth/reset-password"]
    G -->|"Token hợp lệ, chưa dùng"| H["Đổi passwordHash, isVerified=true, tokenVersion++ (hủy phiên cũ), usedAt -> 204"]
    H --> I["Chuyển về LoginPage, đăng nhập lại (cookie cũ trả 401)"]
    G -->|"Token sai / hết hạn / đã dùng"| J["Báo 400: liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn"]
    G -->|"Quá giới hạn"| K["Báo 429: vui lòng thử lại sau"]
```

## 4. Luồng Bình luận của thành viên

```mermaid
flowchart TD
    A["Trang chi tiết game, tab Bình luận"] --> B{"Đã đăng nhập?"}
    B -->|"Chưa"| C["Chuyển tới Trang Đăng nhập"]
    C -->|"Thành công"| A
    B -->|"Rồi"| D["Nhập nội dung / trả lời bình luận"]
    D --> E["POST /api/games/:id/comments"]
    E -->|"Hợp lệ và không vượt 5 lần/phút"| F["Hiển thị bình luận mới ngay, nội dung dạng văn bản"]
    E -->|"Vượt quá 5 lần/phút"| G["Trả 429: Bạn thao tác quá nhanh, vui lòng thử lại sau"]
    E -->|"Nội dung rỗng / quá dài / sai cấp trả lời"| H["Trả 400 kèm lỗi theo từng trường"]
    F --> I["Chủ bình luận: sửa nội dung hoặc xóa (ẩn mềm)"]
    I --> J["Admin có thể xóa (ẩn mềm) bình luận của người khác"]
```

> Tài khoản chưa xác thực email vẫn bình luận bình thường (đủ quyền `user`); FE chỉ nhắc xác thực ở Header.

## 5. Luồng Bookmark: khách lưu → đăng nhập gộp vào tài khoản

```mermaid
flowchart TD
    A["Khách nhấn Yêu thích trên GameCard / GameDetailPage"] --> B{"Đã đăng nhập?"}
    B -->|"Chưa"| C["Lưu hoặc xóa gameId trong localStorage (try/catch)"]
    C --> D["Hiển thị trạng thái yêu thích ngay"]
    B -->|"Rồi"| E["PUT hoặc DELETE /api/bookmarks/:gameId (optimistic update)"]
    E -->|"Lỗi mạng / lỗi server"| F["Hoàn lại trạng thái cũ và báo lỗi"]
    E -->|"Thành công"| G["invalidateQueries ['bookmarks']"]
    H["Khách đăng nhập thành công"] --> I{"localStorage có bookmark khách?"}
    I -->|"Có"| J["POST /api/bookmarks/merge { gameIds } (tối đa 100)"]
    J --> K["Server gộp không trùng, trả danh sách bookmark hiện tại"]
    K --> L["Xóa key bookmarks_guest trong localStorage"]
    I -->|"Không"| M["Gọi GET /api/bookmarks"]
    L --> M
```

## 6. Luồng Admin đăng nhập 2 lớp và đăng bài game mới

```mermaid
flowchart TD
    A["Trang Đăng nhập Admin"] --> B["Nhập Email & Mật khẩu"]
    B -->|"Sai"| C["Báo lỗi 401 chung"]
    B -->|"Đúng"| D{"Admin đã bật TOTP?"}
    D -->|"Chưa"| D1["Set cookie token + totpEnabled=false"]
    D1 --> D2["Chỉ vào /admin/security; API khác (kể cả /api/admin/*) trả 403"]
    D2 --> D3["totp/setup lấy otpauthUrl -> totp/enable nhập mã 6 số"]
    D3 --> D4["Đã bật TOTP; phiên hiện tại dùng tiếp cookie token"]
    D -->|"Rồi"| E["Nhận requiresTotp + cookie totpToken"]
    E --> E1["Nhập mã xác thực 2 lớp TOTP (6 số)"]
    E1 -->|"Sai / hết hạn"| F["Từ chối truy cập, cho nhập lại (tối đa 5 lần / 5 phút)"]
    E1 -->|"Đúng"| G["Set cookie token -> Trang Quản trị Admin"]
    D4 --> G
    G --> H["Mở Form thêm Game mới /admin/games/new"]
    H --> I["Điền thông tin, tải ảnh bìa & screenshot qua POST /api/uploads"]
    I --> J{"Upload hợp lệ? Chỉ 1 ảnh JPG/PNG/WebP <= 5MB, MIME khớp magic bytes (không quét virus)"}
    J -->|"Không"| K["Báo 400 kèm lỗi trường image"]
    J -->|"Có"| L["Lưu Game: POST /api/games"]
    L -->|"Thiếu/sai dữ liệu"| M["Báo 400 chỉ rõ từng trường"]
    L -->|"Hợp lệ"| N["Thêm các phiên bản & link tải (HTTPS + SHA-256)"]
    N --> O["Chuyển trạng thái sang published"]
    O --> P["Game hiển thị công khai trên trang chủ / tìm kiếm"]
```

## 7. Luồng Admin xử lý báo cáo link hỏng

```mermaid
flowchart TD
    A["Danh sách phiếu báo lỗi Pending /admin/reports"] --> B["Admin kiểm tra thực tế link tải"]
    B -->|"Link hỏng thật"| C["Cập nhật link mới hoặc đổi trạng thái link sang dead (PATCH /api/releases/:id)"]
    C --> D["Đổi trạng thái phiếu sang resolved (PATCH /api/reports/:id)"]
    B -->|"Báo cáo sai / link vẫn sống"| E["Đổi trạng thái phiếu sang rejected"]
    D --> F["Phiếu đã xử lý không xử lý lại được (409 nếu thử)"]
    E --> F
```

## 8. Luồng gửi và xử lý yêu cầu gỡ nội dung (Takedown)

```mermaid
flowchart TD
    A["Khách / chủ nội dung mở /legal/takedown"] --> B["Nhập claimantName, claimantEmail, reason, gameId?, evidenceUrl?"]
    B --> C{"Validate dữ liệu"}
    C -->|"Sai"| D["Báo 400 theo từng trường"]
    C -->|"Hợp lệ"| E["POST /api/takedowns -> tạo phiếu pending (201)"]
    E -->|"Quá 3 lần / giờ"| F["Báo 429: vui lòng thử lại sau"]
    E --> G["Admin xem danh sách /admin/takedowns"]
    G --> H{"Admin kiểm tra nội dung"}
    H -->|"Vi phạm"| I["Đổi phiếu sang resolved và ẩn game (status removed) nếu cần"]
    H -->|"Không vi phạm"| J["Đổi phiếu sang rejected"]
```

## 9. Luồng Admin đăng xuất / hết phiên

```mermaid
flowchart TD
    A["Admin nhấn Đăng xuất"] --> B["POST /api/auth/logout"]
    B --> C["Xóa cookie token và totpToken -> 204"]
    C --> D["Chuyển về trang chủ, Header hiện Đăng nhập"]
    E["Cookie token hết hạn, không hợp lệ hoặc tokenVersion lệch DB (sau reset mật khẩu / liên kết Google)"] --> F["API trả 401: Chưa đăng nhập"]
    F --> G["FE xóa trạng thái user và chuyển về LoginPage khi cần quyền"]
```
