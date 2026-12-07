import mongoose, { Document, Schema } from 'mongoose';

export interface ActivityEntry {
  date: string;
  count: number;
}

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: 'student' | 'instructor';
  streakDays: number;
  lastActiveDate?: Date;
  activityLog: ActivityEntry[];
  createdAt: Date;
  updatedAt: Date;
}

const activityEntrySchema = new Schema<ActivityEntry>(
  {
    date: { type: String, required: true },
    count: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: false }
);

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['student', 'instructor'],
      default: 'student',
    },
    streakDays: { type: Number, default: 0, min: 0 },
    lastActiveDate: { type: Date },
    activityLog: { type: [activityEntrySchema], default: [] },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', userSchema);
