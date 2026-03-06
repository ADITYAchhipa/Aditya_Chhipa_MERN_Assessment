import 'express-async-errors';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import courseRoutes from './routes/courseRoutes';
import { ApiError } from './types';

dotenv.config();

// ─── Configuration ─────────────────────────────────────────────────────────────

const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? 'http://localhost:3000';
const IS_PROD = process.env.NODE_ENV === 'production';
const REQUEST_TIMEOUT_MS = 30_000;

// ─── Express app ───────────────────────────────────────────────────────────────

const app = express();

// ─── Security & parsing middleware ─────────────────────────────────────────────

app.use(helmet());
app.use(
    cors({
        origin: CLIENT_ORIGIN,
        methods: ['GET', 'POST', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
        credentials: false,
    })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan(IS_PROD ? 'combined' : 'dev'));

// ─── Request timeout middleware ────────────────────────────────────────────────

app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setTimeout(REQUEST_TIMEOUT_MS, () => {
        const errBody: ApiError = { error: 'Request timeout', code: 'ERR_TIMEOUT' };
        res.status(503).json(errBody);
    });
    next();
});

// ─── Health endpoint ───────────────────────────────────────────────────────────

app.get('/api/health', (_req: Request, res: Response) => {
    const dbState = mongoose.connection.readyState;
    const dbStatus =
        dbState === 1 ? 'connected' : dbState === 2 ? 'connecting' : 'disconnected';
    res.status(dbState === 1 ? 200 : 503).json({
        status: dbState === 1 ? 'ok' : 'degraded',
        db: dbStatus,
        timestamp: new Date().toISOString(),
    });
});

// ─── API Routes ────────────────────────────────────────────────────────────────

app.use('/api/courses', courseRoutes);

// ─── 404 handler ──────────────────────────────────────────────────────────────

app.use((_req: Request, res: Response) => {
    const errBody: ApiError = { error: 'Not found', code: 'ERR_NOT_FOUND' };
    res.status(404).json(errBody);
});

// ─── Global error handler (no stack trace in production) ──────────────────────

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[ERROR]', err);
    const errBody: ApiError = {
        error: IS_PROD
            ? 'Internal server error'
            : err instanceof Error
                ? err.message
                : String(err),
        code: 'ERR_INTERNAL',
    };
    res.status(500).json(errBody);
});

export { app };
