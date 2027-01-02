export interface ApiFieldError {
  field: string;
  message: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly errors?: ApiFieldError[];

  constructor(message: string, status: number, errors?: ApiFieldError[]) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    if (errors) {
      this.errors = errors;
    }
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseFieldErrors(value: unknown): ApiFieldError[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  const errors: ApiFieldError[] = [];
  for (const item of value) {
    if (!isRecord(item)) {
      continue;
    }
    if (typeof item.field === 'string' && typeof item.message === 'string') {
      errors.push({ field: item.field, message: item.message });
    }
  }

  return errors.length > 0 ? errors : undefined;
}

interface ParsedErrorBody {
  message?: string;
  errors?: ApiFieldError[];
}

async function parseErrorBody(response: Response): Promise<ParsedErrorBody> {
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    return {};
  }

  try {
    const body: unknown = await response.json();
    if (!isRecord(body)) {
      return {};
    }

    return {
      message: typeof body.message === 'string' ? body.message : undefined,
      errors: parseFieldErrors(body.errors),
    };
  } catch {
    return {};
  }
}

function getFallbackMessage(status: number): string {
  switch (status) {
    case 400:
      return 'Dữ liệu không hợp lệ';
    case 401:
      return 'Chưa đăng nhập';
    case 403:
      return 'Bạn không có quyền thực hiện thao tác này';
    case 404:
      return 'Không tìm thấy đường dẫn';
    case 429:
      return 'Bạn thao tác quá nhanh, vui lòng thử lại sau';
    default:
      return status >= 500
        ? 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại kết nối.'
        : 'Lỗi hệ thống';
  }
}

export async function http<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }
  if (typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(path, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new ApiError(
      'Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại kết nối.',
      0,
    );
  }

  if (response.status === 204 || response.status === 205) {
    return undefined as T;
  }

  if (!response.ok) {
    const { message, errors } = await parseErrorBody(response);
    throw new ApiError(
      message ?? getFallbackMessage(response.status),
      response.status,
      errors,
    );
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new ApiError('Dữ liệu trả về không hợp lệ', response.status);
  }
}
