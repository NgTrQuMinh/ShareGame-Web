import mongoose from 'mongoose';

// Chặn toán tử độc hại từ input người dùng trong truy vấn Mongoose
mongoose.set('sanitizeFilter', true);

export async function connectDB(uri: string): Promise<void> {
  await mongoose.connect(uri);
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
}
