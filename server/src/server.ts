import type { Server } from 'node:http';
import app from './app.js';
import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';

let server: Server | undefined;
let isShuttingDown = false;

async function shutdown(signal: string): Promise<void> {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;
  process.stdout.write(`Nhận tín hiệu ${signal}, đang dừng server...\n`);

  if (server) {
    await new Promise<void>((resolve) => {
      server?.close(() => resolve());
    });
  }

  await disconnectDB().catch(() => undefined);
  process.exit(0);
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
  server = app.listen(env.PORT, () => {
    process.stdout.write(`Server đang chạy tại http://localhost:${env.PORT}\n`);
  });

  server.on('error', (error) => {
    process.stderr.write(`[server] Không thể mở cổng ${env.PORT} (${error.name})\n`);
    void disconnectDB()
      .catch(() => undefined)
      .finally(() => process.exit(1));
  });
}

process.on('SIGINT', () => {
  void shutdown('SIGINT');
});

process.on('SIGTERM', () => {
  void shutdown('SIGTERM');
});

void start();
