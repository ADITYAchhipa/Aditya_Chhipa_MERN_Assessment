export type Category = 'Tech' | 'Design' | 'Business' | 'Marketing';

export const CATEGORIES: readonly Category[] = [
    'Tech',
    'Design',
    'Business',
    'Marketing',
];

// ─── Request shapes ────────────────────────────────────────────────────────────

export interface CreateCourseBody {
    courseCode: string;
    title: string;
    instructor: string;
    category: Category;
    durationHrs: number;
}

export interface ListCoursesQuery {
    limit?: string;
    offset?: string;
}

// ─── Response shapes ───────────────────────────────────────────────────────────

export interface CourseDTO {
    _id: string;
    courseCode: string;
    title: string;
    instructor: string;
    category: Category;
    durationHrs: number;
    createdAt: string;
    updatedAt: string;
}

export type CategoryStats = Record<Category, number>;

export interface ApiError {
    error: string;
    code?: string;
    details?: unknown;
}
