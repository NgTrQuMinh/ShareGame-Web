import { Schema, model, type Types } from 'mongoose';

export interface RequirementLevel {
  cpuText: string;
  gpuText: string;
  cpuId: Types.ObjectId | null;
  gpuId: Types.ObjectId | null;
  ramGB: number;
  storageGB: number;
  os: string;
}

export interface GameRequirements {
  minimum: RequirementLevel;
  recommended: RequirementLevel;
}

export interface Game {
  title: string;
  slug: string;
  titleSearch: string[];
  cover: string;
  screenshots: string[];
  genres: Types.ObjectId[];
  description: string;
  installGuide: string;
  requirements: GameRequirements;
  license: string;
  isFeatured: boolean;
  status: 'draft' | 'pending' | 'published' | 'rejected' | 'removed';
  createdAt: Date;
  updatedAt: Date;
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isHttpsUrl(value: string): boolean {
  if (!value.startsWith('https://')) {
    return false;
  }
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

const requirementLevelSchema = new Schema<RequirementLevel>(
  {
    cpuText: {
      type: String,
      required: true,
      minlength: 1,
      maxlength: 200,
    },
    gpuText: {
      type: String,
      required: true,
      minlength: 1,
      maxlength: 200,
    },
    cpuId: {
      type: Schema.Types.ObjectId,
      ref: 'Hardware',
      default: null,
    },
    gpuId: {
      type: Schema.Types.ObjectId,
      ref: 'Hardware',
      default: null,
    },
    ramGB: {
      type: Number,
      required: true,
      min: 0,
    },
    storageGB: {
      type: Number,
      required: true,
      min: 0,
    },
    os: {
      type: String,
      required: true,
      minlength: 1,
      maxlength: 100,
    },
  },
  {
    _id: false,
  },
);

const requirementsSchema = new Schema<GameRequirements>(
  {
    minimum: {
      type: requirementLevelSchema,
      required: true,
    },
    recommended: {
      type: requirementLevelSchema,
      required: true,
    },
  },
  {
    _id: false,
  },
);

const gameSchema = new Schema<Game>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 200,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      maxlength: 200,
      match: SLUG_PATTERN,
    },
    titleSearch: {
      type: [String],
      default: [],
    },
    cover: {
      type: String,
      required: true,
      validate: {
        validator: isHttpsUrl,
        message: 'Chỉ chấp nhận URL https://',
      },
    },
    screenshots: {
      type: [String],
      default: [],
      validate: {
        validator: (urls: string[]) => urls.length <= 20 && urls.every(isHttpsUrl),
        message: 'Tối đa 20 URL https:// hợp lệ',
      },
    },
    genres: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: 'Genre',
        },
      ],
      required: true,
      validate: {
        validator: (ids: Types.ObjectId[]) => ids.length >= 1,
        message: 'Cần ít nhất 1 thể loại',
      },
    },
    description: {
      type: String,
      required: true,
      minlength: 1,
      maxlength: 20000,
    },
    installGuide: {
      type: String,
      default: '',
      maxlength: 20000,
    },
    requirements: {
      type: requirementsSchema,
      required: true,
    },
    license: {
      type: String,
      required: true,
      minlength: 1,
      maxlength: 100,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['draft', 'pending', 'published', 'rejected', 'removed'],
      default: 'draft',
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

gameSchema.index({ status: 1, isFeatured: 1, updatedAt: -1 });
gameSchema.index({ status: 1, genres: 1, createdAt: -1 });
gameSchema.index({ status: 1, createdAt: -1 });
gameSchema.index({ status: 1, title: 1 });
gameSchema.index({ titleSearch: 1 });
gameSchema.index({ title: 'text', description: 'text' }, { default_language: 'none' });

export default model<Game>('Game', gameSchema);
