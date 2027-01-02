import { Schema, model } from 'mongoose';

export interface Genre {
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const genreSchema = new Schema<Genre>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: SLUG_PATTERN,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export default model<Genre>('Genre', genreSchema);
