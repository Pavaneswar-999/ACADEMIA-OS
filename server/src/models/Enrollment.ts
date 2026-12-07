import mongoose, { Document, Schema, Types } from 'mongoose';

export type EnrollmentStatus = 'enrolled' | 'in-progress' | 'completed';

export interface ILessonNote {
  lessonId: string;
  content: string;
  updatedAt: Date;
}

export interface IEnrollment extends Document {
  userId: Types.ObjectId;
  courseId: Types.ObjectId;
  completedLessons: string[];
  lessonNotes: ILessonNote[];
  progressPercent: number;
  lastAccessedLessonId?: string;
  status: EnrollmentStatus;
  enrolledAt: Date;
  updatedAt: Date;
}

const lessonNoteSchema = new Schema<ILessonNote>(
  {
    lessonId: { type: String, required: true },
    content: { type: String, required: true, maxlength: 10000 },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const enrollmentSchema = new Schema<IEnrollment>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    completedLessons: { type: [String], default: [] },
    lessonNotes: { type: [lessonNoteSchema], default: [] },
    progressPercent: { type: Number, default: 0, min: 0, max: 100 },
    lastAccessedLessonId: { type: String },
    status: {
      type: String,
      enum: ['enrolled', 'in-progress', 'completed'],
      default: 'enrolled',
    },
    enrolledAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

enrollmentSchema.index({ userId: 1, courseId: 1 }, { unique: true });

export const Enrollment = mongoose.model<IEnrollment>('Enrollment', enrollmentSchema);
