import React, { useState, useEffect, useCallback, useRef } from 'react';
import MetricCard from './components/MetricCard';
import SearchBar from './components/SearchBar';
import CourseList from './components/CourseList';
import { CourseDTO, CategoryStats, CATEGORIES, Category } from './types/api';
import { CreateCourseModal } from './components/CreateCourseModal';
import { SpinningCoinReveal } from './components/SpinningCoin';

const API_BASE = import.meta.env.VITE_API_URL ?? '/api';
const DEBOUNCE_MS = 300;

const App: React.FC = () => {
    // ── State ──────────────────────────────────────────────────────────────────
    const [courses, setCourses] = useState<CourseDTO[]>([]);
    const [stats, setStats] = useState<CategoryStats | null>(null);
    const [statsLoading, setStatsLoading] = useState(true);
    const [coursesLoading, setCoursesLoading] = useState(true);
    const [coursesError, setCoursesError] = useState<string | null>(null);

    // Debounce: inputQuery drives the SearchBar display; debouncedQuery drives the filter
    const [inputQuery, setInputQuery] = useState('');
    const [debouncedQuery, setDebouncedQuery] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [activeCategory, setActiveCategory] = useState<Category | null>(null);
    const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    // ── Debounce handler ───────────────────────────────────────────────────────
    const handleSearch = useCallback((query: string) => {
        setInputQuery(query);
        if (debounceTimer.current) clearTimeout(debounceTimer.current);
        debounceTimer.current = setTimeout(() => {
            setDebouncedQuery(query);
        }, DEBOUNCE_MS);
    }, []);

    // Cleanup timer on unmount
    useEffect(() => {
        return () => {
            if (debounceTimer.current) clearTimeout(debounceTimer.current);
        };
    }, []);

    // ── Fetch stats ────────────────────────────────────────────────────────────
    useEffect(() => {
        const controller = new AbortController();
        setStatsLoading(true);

        fetch(`${API_BASE}/courses/stats`, { signal: controller.signal })
            .then(async (res) => {
                if (!res.ok) throw new Error(`Stats fetch failed: ${res.status}`);
                return res.json() as Promise<CategoryStats>;
            })
            .then((data) => {
                setStats(data);
                setStatsLoading(false);
            })
            .catch((err: unknown) => {
                if (err instanceof Error && err.name === 'AbortError') return;
                console.error('[Stats] fetch error:', err);
                setStatsLoading(false);
            });

        return () => controller.abort();
    }, []);

    const fetchStats = useCallback(() => {
        setStatsLoading(true);
        fetch(`${API_BASE}/courses/stats`)
            .then(res => res.json())
            .then(data => { setStats(data); setStatsLoading(false); })
            .catch(() => setStatsLoading(false));
    }, []);

    const fetchCourses = useCallback(() => {
        setCoursesLoading(true);
        fetch(`${API_BASE}/courses`)
            .then(res => res.json())
            .then(data => { setCourses(data); setCoursesLoading(false); })
            .catch(() => setCoursesLoading(false));
    }, []);

    // ── Fetch courses ──────────────────────────────────────────────────────────
    useEffect(() => {
        const controller = new AbortController();
        setCoursesLoading(true);
        setCoursesError(null);

        fetch(`${API_BASE}/courses`, { signal: controller.signal })
            .then(async (res) => {
                if (!res.ok) throw new Error(`Courses fetch failed: ${res.status}`);
                return res.json() as Promise<CourseDTO[]>;
            })
            .then((data) => {
                setCourses(data);
                setCoursesLoading(false);
            })
            .catch((err: unknown) => {
                if (err instanceof Error && err.name === 'AbortError') return;
                const msg = err instanceof Error ? err.message : 'Unknown error loading courses';
                console.error('[Courses] fetch error:', err);
                setCoursesError(msg);
                setCoursesLoading(false);
            });

        return () => controller.abort();
    }, []);

    // ── Delete course ──────────────────────────────────────────────────────────
    const handleDeleteCourse = useCallback(async (id: string) => {
        if (!confirm('Are you sure you want to delete this course?')) return;

        try {
            const res = await fetch(`${API_BASE}/courses/${id}`, {
                method: 'DELETE',
            });

            if (!res.ok) {
                const data = await res.json().catch(() => null);
                throw new Error(data?.error || `Delete failed: ${res.status}`);
            }

            // Immediately remove from local state for snappy UI
            setCourses(prev => prev.filter(c => c._id !== id));
            // Refresh stats to ensure counts remain accurate
            fetchStats();
        } catch (err: unknown) {
            console.error('[Delete] error:', err);
            alert(err instanceof Error ? err.message : 'Failed to delete course');
        }
    }, [fetchStats]);

    return (
        <div className="app">
            <SpinningCoinReveal logoUrl="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSJVKRB-N_FXGp4rZF7ozYc_cdcBcsCCYPeA&s" />

            <main className="app-main">
                {/* Metrics Row */}
                <section aria-label="Course statistics" className="metrics-section">
                    <h2 className="section-title">Overview</h2>
                    <div className="metrics-grid">
                        {CATEGORIES.map((cat) => (
                            <MetricCard
                                key={cat}
                                category={cat}
                                count={stats?.[cat] ?? 0}
                                loading={statsLoading}
                                isActive={activeCategory === cat}
                                onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
                            />
                        ))}
                    </div>
                </section>

                {/* Search + List */}
                <section aria-label="Course catalog" className="catalog-section">
                    <div className="catalog-header">
                        <div className="catalog-header-title">
                            <h2 className="section-title">All Courses</h2>
                            <div className="catalog-actions">
                                {(activeCategory || inputQuery) && (
                                    <button
                                        className="btn-secondary btn-clear-filters"
                                        onClick={() => {
                                            setActiveCategory(null);
                                            setInputQuery('');
                                            setDebouncedQuery('');
                                        }}
                                    >
                                        Clear Filters
                                    </button>
                                )}
                                <button className="btn-primary" onClick={() => setIsAddModalOpen(true)}>
                                    + Add Course
                                </button>
                            </div>
                        </div>
                        <SearchBar value={inputQuery} onChange={handleSearch} />
                    </div>
                    <CourseList
                        courses={courses}
                        loading={coursesLoading}
                        error={coursesError}
                        searchQuery={debouncedQuery}
                        activeCategory={activeCategory}
                        onDelete={handleDeleteCourse}
                    />
                </section>
            </main>

            <footer className="app-footer">
                <p>© {new Date().getFullYear()} Edu-Stream &mdash; Course Catalog Assessment</p>
            </footer>

            {isAddModalOpen && (
                <CreateCourseModal
                    onClose={() => setIsAddModalOpen(false)}
                    onSuccess={() => {
                        setIsAddModalOpen(false);
                        fetchStats();
                        fetchCourses();
                    }}
                />
            )}
        </div>
    );
};

export default App;
