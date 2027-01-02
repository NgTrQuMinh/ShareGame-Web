import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

// Nạp file .env nằm tại thư mục gốc của server (server/.env)
dotenv.config({
  path: fileURLToPath(new URL('../../.env', import.meta.url)),
  quiet: true,
});

// Biến chuỗi rỗng trong .env được coi như chưa cấu hình
const emptyToUndefined = (value: unknown): unknown => {
  if (typeof value === 'string' && value.trim() === '') {
    return undefined;
  }
  return value;
};

const optionalString = z.preprocess(emptyToUndefined, z.string().trim().optional());
const optionalUrl = z.preprocess(emptyToUndefined, z.string().url().optional());
const optionalPositiveInt = z.preprocess(
  emptyToUndefined,
  z.coerce.number().int().positive().optional(),
);

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    MONGODB_URI: z
      .string()
      .trim()
      .min(1, 'Không được để trống')
      .refine(
        (value) => value.startsWith('mongodb://') || value.startsWith('mongodb+srv://'),
        'Phải bắt đầu bằng mongodb:// hoặc mongodb+srv://',
      ),
    TEST_MONGODB_URI: optionalString,
    JWT_SECRET: z.string().min(32, 'Tối thiểu 32 ký tự'),
    JWT_EXPIRES_IN: z.string().trim().min(1).default('7d'),
    TOTP_TOKEN_EXPIRES_IN: z.string().trim().min(1).default('10m'),
    BCRYPT_ROUNDS: z.coerce.number().int().min(4).max(15).default(10),
    CLIENT_URL: z.string().url().default('http://localhost:5173'),
    CORS_ORIGINS: optionalString,
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
    CLOUDINARY_CLOUD_NAME: optionalString,
    CLOUDINARY_API_KEY: optionalString,
    CLOUDINARY_API_SECRET: optionalString,
    GOOGLE_CLIENT_ID: optionalString,
    GOOGLE_CLIENT_SECRET: optionalString,
    GOOGLE_CALLBACK_URL: optionalUrl,
    MAIL_FROM_EMAIL: z.preprocess(emptyToUndefined, z.string().email().optional()),
    MAIL_FROM_NAME: z.string().trim().min(1).default('ShareGameWeb'),
    MAILTRAP_HOST: optionalString,
    MAILTRAP_PORT: optionalPositiveInt,
    MAILTRAP_USER: optionalString,
    MAILTRAP_PASS: optionalString,
    BREVO_API_KEY: optionalString,
    ADMIN_USERNAME: optionalString,
    ADMIN_EMAIL: z.preprocess(emptyToUndefined, z.string().email().optional()),
    ADMIN_PASSWORD: optionalString,
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV === 'production' && !data.BREVO_API_KEY) {
      ctx.addIssue({
        code: 'custom',
        path: ['BREVO_API_KEY'],
        message: 'Bắt buộc ở môi trường production',
      });
    }
  });

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const missing = new Set<string>();
  const invalid = new Set<string>();

  for (const issue of parsedEnv.error.issues) {
    const key = issue.path.join('.') || 'ENV';
    const rawValue = process.env[key];
    if (rawValue === undefined || rawValue.trim() === '') {
      missing.add(key);
    } else {
      invalid.add(key);
    }
  }

  // Chỉ báo tên biến, tuyệt đối không in giá trị môi trường
  const messages: string[] = [];
  if (missing.size > 0) {
    messages.push(`Thiếu biến môi trường: ${[...missing].join(', ')}`);
  }
  if (invalid.size > 0) {
    messages.push(`Biến môi trường không hợp lệ: ${[...invalid].join(', ')}`);
  }

  process.stderr.write(`[env] ${messages.join(' | ')}\n`);
  process.exit(1);
}

export const env = parsedEnv.data;
