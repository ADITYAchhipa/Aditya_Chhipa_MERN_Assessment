import React, { useState } from 'react';
import { CATEGORIES } from '../types/api';

interface CreateCourseModalProps {
    onClose: () => void;
    onSuccess: () => void;
}

const API_BASE = import.meta.env.VITE_API_URL ?? '/api';

export const CreateCourseModal: React.FC<CreateCourseModalProps> = ({ onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        courseCode: '',
        title: '',
        instructor: '',
        category: CATEGORIES[0],
        durationHrs: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const payload = {
                ...formData,
                durationHrs: parseFloat(formData.durationHrs),
            };

            const res = await fetch(`${API_BASE}/courses`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => null);
                throw new Error(errData?.error || `Failed to create course (${res.status})`);
            }

            onSuccess();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Add New Course</h2>
                    <button className="modal-close" onClick={onClose} aria-label="Close modal">
                        &times;
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="modal-form">
                    {error && <div className="modal-error">{error}</div>}

                    <div className="form-group">
                        <label htmlFor="courseCode">Course Code</label>
                        <input
                            type="text"
                            id="courseCode"
                            name="courseCode"
                            value={formData.courseCode}
                            onChange={handleChange}
                            placeholder="e.g. CS-101"
                            required
                            pattern="^[A-Za-z0-9\-_]{2,20}$"
                            title="2-20 alphanumeric characters, hyphens, or underscores"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="title">Title</label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="e.g. Intro to Computer Science"
                            required
                            minLength={2}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="instructor">Instructor</label>
                        <input
                            type="text"
                            id="instructor"
                            name="instructor"
                            value={formData.instructor}
                            onChange={handleChange}
                            placeholder="e.g. Dr. Ada Lovelace"
                            required
                            minLength={2}
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="category">Category</label>
                            <select
                                id="category"
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                required
                            >
                                {CATEGORIES.map(cat => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="durationHrs">Duration (Hrs)</label>
                            <input
                                type="number"
                                id="durationHrs"
                                name="durationHrs"
                                value={formData.durationHrs}
                                onChange={handleChange}
                                placeholder="e.g. 10.5"
                                required
                                min="0.1"
                                step="0.1"
                            />
                        </div>
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick={onClose} disabled={loading}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Adding...' : 'Add Course'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
