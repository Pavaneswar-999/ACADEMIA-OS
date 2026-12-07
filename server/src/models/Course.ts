import mongoose, { Document, Schema } from 'mongoose';

export type CourseCategory =
  | 'Frontend Engineering'
  | 'Distributed Systems'
  | 'UI/UX Architecture'
  | 'Cloud & DevOps'
  | 'Algorithms & DSA';

export type CourseLevel = 'Foundational' | 'Intermediate' | 'Advanced';

export type LessonType = 'article' | 'video' | 'exercise';

export interface ILessonCheckpoint {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ILesson {
  id: string;
  title: string;
  durationMinutes: number;
  type: LessonType;
  videoUrl?: string;
  videoTitle?: string;
  keyTakeaways: string[];
  checkpoint?: ILessonCheckpoint;
  contentMarkdown: string;
}

export interface IModule {
  id: string;
  title: string;
  lessons: ILesson[];
}

export interface ICourse extends Document {
  title: string;
  slug: string;
  tagline: string;
  category: CourseCategory;
  level: CourseLevel;
  instructor: {
    name: string;
    title: string;
    avatarUrl: string;
  };
  durationMinutes: number;
  rating: number;
  enrolledCount: number;
  modules: IModule[];
  createdAt: Date;
  updatedAt: Date;
}

const checkpointSchema = new Schema<ILessonCheckpoint>(
  {
    question: { type: String, required: true },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true, min: 0 },
    explanation: { type: String, required: true },
  },
  { _id: false }
);

const lessonSchema = new Schema<ILesson>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    durationMinutes: { type: Number, required: true, min: 1 },
    type: {
      type: String,
      enum: ['article', 'video', 'exercise'],
      default: 'article',
    },
    videoUrl: { type: String, default: '' },
    videoTitle: { type: String, default: '' },
    keyTakeaways: { type: [String], default: [] },
    checkpoint: { type: checkpointSchema, required: false },
    contentMarkdown: { type: String, required: true },
  },
  { _id: false }
);

const moduleSchema = new Schema<IModule>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    lessons: { type: [lessonSchema], default: [] },
  },
  { _id: false }
);

const courseSchema = new Schema<ICourse>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true, trim: true },
    tagline: { type: String, default: '', trim: true },
    category: {
      type: String,
      enum: [
        'Frontend Engineering',
        'Distributed Systems',
        'UI/UX Architecture',
        'Cloud & DevOps',
        'Algorithms & DSA',
      ],
      required: true,
      index: true,
    },
    level: {
      type: String,
      enum: ['Foundational', 'Intermediate', 'Advanced'],
      required: true,
      index: true,
    },
    instructor: {
      name: { type: String, required: true },
      title: { type: String, required: true },
      avatarUrl: { type: String, default: '' },
    },
    durationMinutes: { type: Number, required: true, min: 1 },
    rating: { type: Number, default: 4.9, min: 0, max: 5 },
    enrolledCount: { type: Number, default: 0, min: 0 },
    modules: { type: [moduleSchema], default: [] },
  },
  { timestamps: true }
);

export const Course = mongoose.model<ICourse>('Course', courseSchema);
