import { Schema, model } from 'mongoose';

export interface User {
  username: string;
  email: string;
  passwordHash?: string | null;
  googleId?: string;
  role: 'user' | 'uploader' | 'moderator' | 'admin';
  isVerified: boolean;
  tokenVersion: number;
  totpSecret: string | null;
  totpPendingSecret: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<User>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
      match: /^[a-zA-Z0-9_]+$/,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    passwordHash: {
      type: String,
      select: false,
      // Chỉ bắt buộc khi tài khoản không liên kết Google
      required: function (this: User) {
        return !this.googleId;
      },
    },
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
    role: {
      type: String,
      enum: ['user', 'uploader', 'moderator', 'admin'],
      default: 'user',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    tokenVersion: {
      type: Number,
      default: 0,
    },
    totpSecret: {
      type: String,
      select: false,
      default: null,
    },
    totpPendingSecret: {
      type: String,
      select: false,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export default model<User>('User', userSchema);
