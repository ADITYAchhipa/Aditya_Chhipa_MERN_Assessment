// ─── Category enum ─────────────────────────────────────────────────────────────

export type Category = 'Tech' | 'Design' | 'Business' | 'Marketing';

export const CATEGORIES: readonly Category[] = [
    'Tech',
    'Design',
    'Business',
    'Marketing',
];

// ─── API response shapes ───────────────────────────────────────────────────────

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

// ─── Component prop shapes ─────────────────────────────────────────────────────

export interface MetricCardProps {
    category: Category;
    count: number;
    loading: boolean;
    isActive?: boolean;
    onClick?: () => void;
}

export interface SearchBarProps {
    value: string;
    onChange: (query: string) => void;
    placeholder?: string;
}

export interface CourseListProps {
    courses: CourseDTO[];
    loading: boolean;
    error: string | null;
    searchQuery: string;
    activeCategory?: Category | null;
    onDelete?: (id: string) => void;
}

export interface CourseCardProps {
    course: CourseDTO;
    onDelete?: (id: string) => void;
}
