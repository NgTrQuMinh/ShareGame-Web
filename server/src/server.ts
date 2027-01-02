import http from 'node:http';
import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';

// Server tối thiểu cho 0.BE1; 0.BE2 sẽ thay bằng ứng dụng Express
const server = http.createServer((_req, res) => {
  res.statusCode = 404;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ message: 'Không tìm thấy đường dẫn' }));
});

async function shutdown(signal: string): Promise<void> {
  process.stdout.write(`Nhận tín hiệu ${signal}, đang dừng server...\n`);
  server.close(() => {
    void disconnectDB()
      .catch(() => undefined)
      .finally(() => process.exit(0));
  });
}

async function start(): Promise<void> {
  try {
    await connectDB(env.MONGODB_URI);
  } catch (error) {
    const errorName = error instanceof Error ? error.name : 'UnknownError';
    // Không in chuỗi kết nối hoặc thông tin nhạy cảm
    process.stderr.write(`[db] Kết nối MongoDB thất bại (${errorName})\n`);
    process.exit(1);
  }

  // Chỉ mở cổng sau khi kết nối MongoDB thành công
  server.listen(env.PORT, () => {
    process.stdout.write(`Server đang chạy tại http://localhost:${env.PORT}\n`);
  });
}

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});

void start();
