import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { app } from './app';

dotenv.config();

const PORT = parseInt(process.env.PORT ?? '5000', 10);
const MONGO_URI = process.env.MONGO_URI ?? 'mongodb://localhost:27017/edustream';

// ─── Database connection + server start ───────────────────────────────────────

let server: ReturnType<typeof app.listen>;

async function start(): Promise<void> {
    await mongoose.connect(MONGO_URI, {
        serverSelectionTimeoutMS: 10_000,
        socketTimeoutMS: 45_000,
    });
    console.log(`[DB] Connected to MongoDB at ${MONGO_URI}`);

    server = app.listen(PORT, () => {
        console.log(`[SERVER] Edu-Stream API running on port ${PORT}`);
    });
}

// ─── Graceful shutdown ─────────────────────────────────────────────────────────

async function shutdown(signal: string): Promise<void> {
    console.log(`[SERVER] ${signal} received — shutting down gracefully`);
    server?.close(async () => {
        await mongoose.connection.close();
        console.log('[SERVER] Shutdown complete');
        process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));

start().catch((err) => {
    console.error('[FATAL] Cannot start server:', err);
    process.exit(1);
});
