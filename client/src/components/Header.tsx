import { Link } from 'react-router-dom';

function Header() {
  return (
    <header className="border-b border-slate-800 bg-slate-950/95">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 rounded-lg text-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
        >
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center rounded-lg bg-orange-500 text-sm font-bold text-slate-950"
          >
            SG
          </span>
          <span className="text-lg font-semibold tracking-tight">ShareGameWeb</span>
        </Link>

        {/* Khung chờ nối chức năng tìm kiếm, yêu thích và đăng nhập ở các việc sau */}
        <div className="flex items-center gap-2 text-sm text-slate-300 sm:gap-3">
          <span className="hidden rounded-md px-2 py-1.5 sm:inline">Tìm kiếm</span>
          <span className="hidden rounded-md px-2 py-1.5 sm:inline">Yêu thích</span>
          <span className="rounded-md border border-orange-500/60 px-3 py-1.5 font-medium text-orange-400">
            Đăng nhập
          </span>
        </div>
      </div>
    </header>
  );
}

export default Header;
