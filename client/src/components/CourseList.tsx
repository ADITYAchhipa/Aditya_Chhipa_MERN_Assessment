import React, { useMemo } from 'react';
import { CourseListProps } from '../types/api';
import CourseCard from './CourseCard';

const CourseList: React.FC<CourseListProps> = ({ courses, loading, error, searchQuery, activeCategory, onDelete }) => {
    const filtered = useMemo(() => {
        let result = courses;
        if (activeCategory) {
            result = result.filter(c => c.category === activeCategory);
        }
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            result = result.filter(c => c.title.toLowerCase().includes(q));
        }
        return result;
    }, [courses, searchQuery, activeCategory]);

    if (error) {
        return (
            <div className="courses-state courses-state--error" role="alert">
                <span className="courses-state__icon">⚠️</span>
                <p className="courses-state__title">Failed to load courses</p>
                <p className="courses-state__msg">{error}</p>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="course-grid" aria-label="Loading courses">
                {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="course-card course-card--skeleton" aria-hidden="true">
                        <div className="skeleton skeleton--badge" />
                        <div className="skeleton skeleton--title" />
                        <div className="skeleton skeleton--meta" />
                    </div>
                ))}
            </div>
        );
    }

    if (courses.length === 0) {
        return (
            <div className="courses-state" role="status">
                <span className="courses-state__icon">📚</span>
                <p className="courses-state__title">No courses yet</p>
                <p className="courses-state__msg">Add your first course via the API to get started.</p>
            </div>
        );
    }

    if (filtered.length === 0) {
        return (
            <div className="courses-state" role="status">
                <span className="courses-state__icon">🔍</span>
                <p className="courses-state__title">No results found</p>
                <p className="courses-state__msg">
                    {activeCategory && searchQuery.trim()
                        ? `No "${searchQuery}" courses found in ${activeCategory}.`
                        : activeCategory
                            ? `No courses found in ${activeCategory}.`
                            : `No results for "${searchQuery}".`}
                </p>
            </div>
        );
    }

    return (
        <div>
            <p className="courses-count" role="status">
                Showing {filtered.length} of {courses.length} course{courses.length !== 1 ? 's' : ''}
            </p>
            <div className="course-grid">
                {filtered.map((course) => (
                    <CourseCard key={course._id} course={course} onDelete={onDelete} />
                ))}
            </div>
        </div>
    );
};

export default CourseList;
