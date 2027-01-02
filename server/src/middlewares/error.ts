import type { ErrorRequestHandler, RequestHandler } from 'express';

const DEFAULT_CLIENT_MESSAGES: Record<number, string> = {
  400: 'Dữ liệu không hợp lệ',
  401: 'Chưa đăng nhập',
  403: 'Bạn không có quyền thực hiện thao tác này',
  404: 'Không tìm thấy đường dẫn',
  409: 'Dữ liệu bị trùng hoặc xung đột',
  429: 'Bạn thao tác quá nhanh, vui lòng thử lại sau',
};

function readField(error: unknown, field: string): unknown {
  if (typeof error !== 'object' || error === null || !(field in error)) {
    return undefined;
  }
  return (error as Record<string, unknown>)[field];
}

function getHttpStatus(error: unknown): number | undefined {
  const status = readField(error, 'status');
  if (typeof status === 'number' && Number.isInteger(status)) {
    return status;
  }

  const statusCode = readField(error, 'statusCode');
  if (typeof statusCode === 'number' && Number.isInteger(statusCode)) {
    return statusCode;
  }

  return undefined;
}

function getClientMessage(
  status: number,
  errorType: unknown,
  errorMessage: unknown,
): string {
  // Lỗi parse JSON của express.json không trả chi tiết kỹ thuật ra client
  if (status === 400 && errorType === 'entity.parse.failed') {
    return 'Dữ liệu không hợp lệ';
  }

  if (typeof errorMessage === 'string' && errorMessage.trim() !== '') {
    return errorMessage;
  }

  return DEFAULT_CLIENT_MESSAGES[status] ?? 'Dữ liệu không hợp lệ';
}

function logServerError(error: unknown): void {
  if (error instanceof Error) {
    process.stderr.write(`${error.stack ?? error.message}\n`);
    return;
  }
  process.stderr.write(`${String(error)}\n`);
}

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ message: 'Không tìm thấy đường dẫn' });
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  const rawStatus = getHttpStatus(error);
  const status =
    rawStatus !== undefined && rawStatus >= 400 && rawStatus <= 599 ? rawStatus : 500;
  const isClientError = status >= 400 && status < 500;
  const errorType = readField(error, 'type');
  const errorMessage = readField(error, 'message');
  const details = readField(error, 'errors');

  const body: { message: string; errors?: unknown } = {
    message: isClientError
      ? getClientMessage(status, errorType, errorMessage)
      : 'Lỗi hệ thống',
  };

  if (Array.isArray(details)) {
    body.errors = details;
  }

  if (!isClientError) {
    logServerError(error);
  }

  res.status(status).json(body);
};
