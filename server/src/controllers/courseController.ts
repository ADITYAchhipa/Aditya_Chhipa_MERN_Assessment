import { Request, Response, NextFunction } from 'express';
import * as courseService from '../services/courseService';
import { CreateCourseBody, ListCoursesQuery, ApiError, CATEGORIES } from '../types';
import mongoose from 'mongoose';

// ─── POST /api/courses ─────────────────────────────────────────────────────────

export async function createCourse(
    req: Request<Record<string, never>, unknown, CreateCourseBody>,
    res: Response,
    next: NextFunction
): Promise<void> {
    const { courseCode, title, instructor, category, durationHrs } = req.body ?? {};

    // ── 1. Presence check ──
    const missing: string[] = [];
    if (courseCode === undefined || courseCode === null) missing.push('courseCode');
    if (title === undefined || title === null) missing.push('title');
    if (instructor === undefined || instructor === null) missing.push('instructor');
    if (category === undefined || category === null) missing.push('category');
    if (durationHrs === undefined || durationHrs === null) missing.push('durationHrs');

    if (missing.length > 0) {
        const errBody: ApiError = {
            error: `Missing required fields: ${missing.join(', ')}`,
            code: 'ERR_VALIDATION',
            details: { missing },
        };
        res.status(400).json(errBody);
        return;
    }

    // ── 2. Whitespace checks ──
    if (typeof title !== 'string' || !title.trim()) {
        res.status(400).json({ error: 'title cannot be empty or whitespace', code: 'ERR_VALIDATION' } as ApiError);
        return;
    }
    if (typeof instructor !== 'string' || !instructor.trim()) {
        res.status(400).json({ error: 'instructor cannot be empty or whitespace', code: 'ERR_VALIDATION' } as ApiError);
        return;
    }
    if (typeof courseCode !== 'string' || !courseCode.trim()) {
        res.status(400).json({ error: 'courseCode cannot be empty or whitespace', code: 'ERR_VALIDATION' } as ApiError);
        return;
    }

    // ── 3. durationHrs range check ──
    if (typeof durationHrs !== 'number' || !isFinite(durationHrs) || durationHrs <= 0) {
        const errBody: ApiError = {
            error: 'durationHrs must be a positive finite number',
            code: 'ERR_VALIDATION',
            details: { field: 'durationHrs', received: durationHrs },
        };
        res.status(400).json(errBody);
        return;
    }

    // ── 4. Category enum check ──
    if (!CATEGORIES.includes(category)) {
        const errBody: ApiError = {
            error: `category must be one of: ${CATEGORIES.join(', ')}`,
            code: 'ERR_VALIDATION',
            details: { field: 'category', received: category, allowed: CATEGORIES },
        };
        res.status(400).json(errBody);
        return;
    }

    // ── 5. Persist ──
    try {
        const course = await courseService.createCourse({
            courseCode,
            title,
            instructor,
            category,
            durationHrs,
        });
        res.status(201).json(course);
    } catch (err: unknown) {
        if (courseService.isDuplicateKeyError(err)) {
            const errBody: ApiError = {
                error: `A course with courseCode "${String(courseCode).toUpperCase()}" already exists`,
                code: 'ERR_DUP_COURSE_CODE',
                details: { courseCode },
            };
            res.status(409).json(errBody);
            return;
        }

        // Mongoose ValidationError fallback
        if (err instanceof mongoose.Error.ValidationError) {
            const errBody: ApiError = {
                error: 'Validation failed',
                code: 'ERR_VALIDATION',
                details: Object.fromEntries(
                    Object.entries(err.errors).map(([k, v]) => [k, v.message])
                ),
            };
            res.status(400).json(errBody);
            return;
        }

        next(err);
    }
}

// ─── GET /api/courses ──────────────────────────────────────────────────────────

export async function listCourses(
    req: Request<Record<string, never>, unknown, unknown, ListCoursesQuery>,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const courses = await courseService.listCourses(req.query);
        res.status(200).json(courses);
    } catch (err: unknown) {
        next(err);
    }
}

// ─── GET /api/courses/stats ────────────────────────────────────────────────────

export async function getCategoryStats(
    _req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const stats = await courseService.getCategoryStats();
        res.status(200).json(stats);
    } catch (err: unknown) {
        next(err);
    }
}

// ─── DELETE /api/courses/:id ───────────────────────────────────────────────────

export async function deleteCourse(
    req: Request<{ id: string }>,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(400).json({ error: 'Invalid course ID format', code: 'ERR_VALIDATION' });
            return;
        }

        const deleted = await courseService.deleteCourse(id);
        if (!deleted) {
            res.status(404).json({ error: 'Course not found', code: 'ERR_NOT_FOUND' });
            return;
        }

        res.status(204).send();
    } catch (err: unknown) {
        next(err);
    }
}
