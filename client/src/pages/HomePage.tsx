import { useQuery } from '@tanstack/react-query';
import { http } from '../api/http';

interface HealthResponse {
  data: {
    status: string;
  };
}

function HomePage() {
  const healthQuery = useQuery({
    queryKey: ['health'],
    queryFn: () => http<HealthResponse>('/api/health'),
    retry: false,
  });

  const errorMessage =
    healthQuery.error instanceof Error
      ? healthQuery.error.message
      : 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại kết nối.';

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold tracking-widest text-orange-400 uppercase">
          ShareGameWeb
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
          Cổng chia sẻ game PC hợp pháp
        </h1>
        <p className="mt-3 text-base text-slate-400">
          Thông tin game, phiên bản và link tải HTTPS kèm mã SHA-256; không lưu trữ file
          game.
        </p>
      </div>

      <div
        className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6"
        aria-live="polite"
      >
        {healthQuery.isPending ? (
          <div className="flex items-center gap-3" role="status" aria-busy="true">
            <span
              aria-hidden="true"
              className="size-3 animate-pulse rounded-full bg-slate-500"
            />
            <div className="space-y-2">
              <div className="h-4 w-40 animate-pulse rounded bg-slate-700" />
              <div className="h-3 w-56 max-w-full animate-pulse rounded bg-slate-800" />
            </div>
            <span className="sr-only">Đang kiểm tra kết nối máy chủ</span>
          </div>
        ) : healthQuery.isError ? (
          <div
            className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            role="alert"
          >
            <div>
              <h2 className="text-base font-semibold text-red-400">
                Lỗi kết nối máy chủ
              </h2>
              <p className="mt-1 text-sm text-slate-400">{errorMessage}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                void healthQuery.refetch();
              }}
              disabled={healthQuery.isFetching}
              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-orange-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {healthQuery.isFetching ? 'Đang thử lại...' : 'Thử lại'}
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3" role="status">
            <span aria-hidden="true" className="size-3 rounded-full bg-emerald-400" />
            <div>
              <h2 className="text-base font-semibold text-emerald-400">
                Máy chủ hoạt động bình thường
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Trạng thái:{' '}
                <span className="font-mono text-emerald-300">
                  {healthQuery.data?.data.status ?? 'ok'}
                </span>
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default HomePage;
