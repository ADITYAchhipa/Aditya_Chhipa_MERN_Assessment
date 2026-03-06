import mongoose from 'mongoose';
import Course, { ICourse } from '../models/course';
import {
    CreateCourseBody,
    ListCoursesQuery,
    CategoryStats,
    CATEGORIES,
} from '../types';

// ─── Create Course ─────────────────────────────────────────────────────────────

export async function createCourse(body: CreateCourseBody): Promise<ICourse> {
    // Whitespace-only guard (schema trim handles the rest)
    if (!body.title?.trim()) throw new Error('VALIDATION:title cannot be empty or whitespace');
    if (!body.instructor?.trim()) throw new Error('VALIDATION:instructor cannot be empty or whitespace');
    if (!body.courseCode?.trim()) throw new Error('VALIDATION:courseCode cannot be empty or whitespace');

    const course = new Course({
        courseCode: body.courseCode,
        title: body.title,
        instructor: body.instructor,
        category: body.category,
        durationHrs: body.durationHrs,
    });

    return course.save();
}

// ─── List Courses ──────────────────────────────────────────────────────────────

export async function listCourses(query: ListCoursesQuery): Promise<ICourse[]> {
    const limit = Math.max(1, Math.min(parseInt(query.limit ?? '100', 10) || 100, 1000));
    const offset = Math.max(0, parseInt(query.offset ?? '0', 10) || 0);

    return Course.find({}, null, {
        skip: offset,
        limit,
        sort: { createdAt: -1 },
        lean: false,
    });
}

// ─── Category Stats ────────────────────────────────────────────────────────────

export async function getCategoryStats(): Promise<CategoryStats> {
    const result = await Course.aggregate<{ _id: string; count: number }>([
        {
            $group: {
                _id: '$category',
                count: { $sum: 1 },
            },
        },
    ]);

    // Zero-fill: all categories must appear even if count is 0
    const stats: CategoryStats = CATEGORIES.reduce((acc, cat) => {
        acc[cat] = 0;
        return acc;
    }, {} as CategoryStats);

    for (const row of result) {
        const cat = row._id;
        if (cat in stats) {
            stats[cat as keyof CategoryStats] = row.count;
        }
    }

    return stats;
}

// ─── Duplicate key detection ───────────────────────────────────────────────────

export function isDuplicateKeyError(err: unknown): boolean {
    if (err instanceof mongoose.mongo.MongoServerError) {
        return err.code === 11000;
    }
    return false;
}

// ─── Delete Course ─────────────────────────────────────────────────────────────

export async function deleteCourse(id: string): Promise<boolean> {
    const result = await Course.findByIdAndDelete(id);
    return result !== null;
}
