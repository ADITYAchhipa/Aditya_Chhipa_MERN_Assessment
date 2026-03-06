import React from 'react';
import { MetricCardProps, Category } from '../types/api';

const CATEGORY_META: Record<Category, { icon: string; gradient: string; accent: string }> = {
    Tech: {
        icon: '💻',
        gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        accent: '#667eea',
    },
    Design: {
        icon: '🎨',
        gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        accent: '#f5576c',
    },
    Business: {
        icon: '📈',
        gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        accent: '#00f2fe',
    },
    Marketing: {
        icon: '📣',
        gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
        accent: '#43e97b',
    },
};

const MetricCard: React.FC<MetricCardProps> = ({ category, count, loading, isActive, onClick }) => {
    const meta = CATEGORY_META[category];

    return (
        <div
            className={`metric-card ${isActive ? 'metric-card--active' : ''} ${onClick ? 'metric-card--clickable' : ''}`}
            onClick={onClick}
            style={{ '--card-gradient': meta.gradient, '--card-accent': meta.accent } as React.CSSProperties}
            role={onClick ? 'button' : undefined}
            tabIndex={onClick ? 0 : undefined}
        >
            <div className="metric-card__header">
                <span className="metric-card__icon" role="img" aria-label={category}>
                    {meta.icon}
                </span>
                <span className="metric-card__label">{category}</span>
            </div>
            <div className="metric-card__body">
                {loading ? (
                    <div className="metric-card__skeleton" aria-label="Loading..." />
                ) : (
                    <span className="metric-card__count">{count}</span>
                )}
                <span className="metric-card__sub">courses</span>
            </div>
        </div>
    );
};

export default MetricCard;
