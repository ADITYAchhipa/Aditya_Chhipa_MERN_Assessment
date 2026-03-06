import React, { useState, useEffect, useCallback, useRef } from 'react';
import MetricCard from './components/MetricCard';
import SearchBar from './components/SearchBar';
import CourseList from './components/CourseList';
import { CourseDTO, CategoryStats, CATEGORIES } from './types/api';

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

    // ── Render ─────────────────────────────────────────────────────────────────
    return (
        <div className="app">
            {/* Header */}
            <header className="app-header">
                <div className="app-header__inner">
                    <div className="app-header__brand">
                        <span className="app-header__logo" aria-hidden="true">🎓</span>
                        <div>
                            <h1 className="app-header__title">Edu-Stream</h1>
                            <p className="app-header__subtitle">Course Catalog Dashboard</p>
                        </div>
                    </div>
                </div>
            </header>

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
                            />
                        ))}
                    </div>
                </section>

                {/* Search + List */}
                <section aria-label="Course catalog" className="catalog-section">
                    <div className="catalog-header">
                        <h2 className="section-title">All Courses</h2>
                        <SearchBar value={inputQuery} onChange={handleSearch} />
                    </div>
                    <CourseList
                        courses={courses}
                        loading={coursesLoading}
                        error={coursesError}
                        searchQuery={debouncedQuery}
                    />
                </section>
            </main>

            <footer className="app-footer">
                <p>© {new Date().getFullYear()} Edu-Stream &mdash; Course Catalog Assessment</p>
            </footer>
        </div>
    );
};

export default App;
