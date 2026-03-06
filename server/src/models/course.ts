import mongoose, { Document, Schema } from 'mongoose';
import { Category, CATEGORIES } from '../types';

// ─── Mongoose Document interface ───────────────────────────────────────────────

export interface ICourse extends Document {
    courseCode: string;
    title: string;
    instructor: string;
    category: Category;
    durationHrs: number;
    createdAt: Date;
    updatedAt: Date;
}

// ─── Schema definition ─────────────────────────────────────────────────────────

const courseSchema = new Schema<ICourse>(
    {
        courseCode: {
            type: String,
            required: [true, 'courseCode is required'],
            unique: true,
            trim: true,
            uppercase: true,
            match: [/^[A-Z0-9\-_]{2,20}$/, 'courseCode must be 2-20 alphanumeric characters'],
        },
        title: {
            type: String,
            required: [true, 'title is required'],
            trim: true,
            minlength: [2, 'title must be at least 2 characters'],
            maxlength: [200, 'title must be at most 200 characters'],
        },
        instructor: {
            type: String,
            required: [true, 'instructor is required'],
            trim: true,
            minlength: [2, 'instructor must be at least 2 characters'],
            maxlength: [100, 'instructor must be at most 100 characters'],
        },
        category: {
            type: String,
            required: [true, 'category is required'],
            enum: {
                values: CATEGORIES as string[],
                message: `category must be one of: ${CATEGORIES.join(', ')}`,
            },
        },
        durationHrs: {
            type: Number,
            required: [true, 'durationHrs is required'],
            min: [0.1, 'durationHrs must be a positive number'],
            validate: {
                validator: (v: number) => isFinite(v) && v > 0,
                message: 'durationHrs must be a positive finite number',
            },
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

// ─── Indexes for performance (courseCode unique index is declared in schema above)
courseSchema.index({ title: 1 });
courseSchema.index({ category: 1 });

// ─── Model export ──────────────────────────────────────────────────────────────
const Course = mongoose.model<ICourse>('Course', courseSchema);
export default Course;
