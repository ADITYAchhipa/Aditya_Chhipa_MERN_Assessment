import React from 'react';
import { CourseCardProps } from '../types/api';

const CATEGORY_COLORS: Record<string, { bg: string; text: string }> = {
    Tech: { bg: 'rgba(102, 126, 234, 0.15)', text: '#8b97f0' },
    Design: { bg: 'rgba(245, 87, 108, 0.15)', text: '#f5576c' },
    Business: { bg: 'rgba(79, 172, 254, 0.15)', text: '#4facfe' },
    Marketing: { bg: 'rgba(67, 233, 123, 0.15)', text: '#43e97b' },
};

const CourseCard: React.FC<CourseCardProps> = ({ course, onDelete }) => {
    const catColor = CATEGORY_COLORS[course.category] ?? { bg: 'rgba(255,255,255,0.1)', text: '#fff' };

    return (
        <article className="course-card">
            <div className="course-card__top">
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span
                        className="course-card__badge"
                        style={{ background: catColor.bg, color: catColor.text }}
                    >
                        {course.category}
                    </span>
                    <span className="course-card__code">{course.courseCode}</span>
                </div>
                {onDelete && (
                    <button
                        onClick={() => onDelete(course._id)}
                        className="course-card__delete"
                        aria-label="Delete course"
                        title="Delete course"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 6h18"></path>
                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                        </svg>
                    </button>
                )}
            </div>
            <h3 className="course-card__title">{course.title}</h3>
            <div className="course-card__meta">
                <span className="course-card__meta-item">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                    </svg>
                    {course.instructor}
                </span>
                <span className="course-card__meta-item">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                    </svg>
                    {course.durationHrs}h
                </span>
            </div>
        </article>
    );
};

export default CourseCard;
