function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-6 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>ShareGameWeb — Cổng chia sẻ game PC hợp pháp, không lưu trữ file game.</p>

        {/* Khung chờ nối route pháp lý ở các việc sau */}
        <nav aria-label="Liên kết pháp lý" className="flex flex-wrap gap-x-4 gap-y-2">
          <span>Điều khoản sử dụng</span>
          <span>Chính sách bảo mật</span>
          <span>Yêu cầu gỡ nội dung</span>
        </nav>
      </div>
    </footer>
  );
}

export default Footer;
