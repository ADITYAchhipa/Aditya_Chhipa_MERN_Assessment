import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { app } from '../src/app';
import Course from '../src/models/course';

let mongod: MongoMemoryServer;

// ─── Setup & Teardown ──────────────────────────────────────────────────────────

beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await mongoose.connect(uri);
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
});

afterEach(async () => {
    await Course.deleteMany({});
});

// ─── POST /api/courses ─────────────────────────────────────────────────────────

describe('POST /api/courses', () => {
    const validPayload = {
        courseCode: 'TS-101',
        title: 'TypeScript Fundamentals',
        instructor: 'Alice Smith',
        category: 'Tech',
        durationHrs: 12.5,
    };

    it('should create a course and return 201', async () => {
        const res = await request(app).post('/api/courses').send(validPayload);
        expect(res.status).toBe(201);
        expect(res.body.courseCode).toBe('TS-101');
        expect(res.body.title).toBe('TypeScript Fundamentals');
        expect(res.body.category).toBe('Tech');
        expect(res.body.durationHrs).toBe(12.5);
        expect(res.body._id).toBeDefined();
    });

    it('should normalise courseCode to uppercase', async () => {
        const res = await request(app)
            .post('/api/courses')
            .send({ ...validPayload, courseCode: 'ts-102' });
        expect(res.status).toBe(201);
        expect(res.body.courseCode).toBe('TS-102');
    });

    it('should return 409 with ERR_DUP_COURSE_CODE on duplicate courseCode', async () => {
        await request(app).post('/api/courses').send(validPayload).expect(201);
        const res = await request(app).post('/api/courses').send(validPayload);
        expect(res.status).toBe(409);
        expect(res.body.code).toBe('ERR_DUP_COURSE_CODE');
        expect(res.body.error).toContain('TS-101');
    });

    it('should return 400 when required fields are missing', async () => {
        const res = await request(app).post('/api/courses').send({ title: 'Only title' });
        expect(res.status).toBe(400);
        expect(res.body.code).toBe('ERR_VALIDATION');
        expect(res.body.details.missing).toContain('courseCode');
    });

    it('should return 400 for invalid category', async () => {
        const res = await request(app)
            .post('/api/courses')
            .send({ ...validPayload, category: 'Cooking' });
        expect(res.status).toBe(400);
        expect(res.body.code).toBe('ERR_VALIDATION');
    });

    it('should return 400 for non-positive durationHrs', async () => {
        const res = await request(app)
            .post('/api/courses')
            .send({ ...validPayload, courseCode: 'TS-103', durationHrs: -5 });
        expect(res.status).toBe(400);
        expect(res.body.code).toBe('ERR_VALIDATION');
    });

    it('should return 400 for durationHrs = 0', async () => {
        const res = await request(app)
            .post('/api/courses')
            .send({ ...validPayload, courseCode: 'TS-104', durationHrs: 0 });
        expect(res.status).toBe(400);
        expect(res.body.code).toBe('ERR_VALIDATION');
    });

    it('should return 400 for whitespace-only title', async () => {
        const res = await request(app)
            .post('/api/courses')
            .send({ ...validPayload, courseCode: 'TS-105', title: '   ' });
        expect(res.status).toBe(400);
        expect(res.body.code).toBe('ERR_VALIDATION');
    });

    it('should return 400 for whitespace-only instructor', async () => {
        const res = await request(app)
            .post('/api/courses')
            .send({ ...validPayload, courseCode: 'TS-106', instructor: '   ' });
        expect(res.status).toBe(400);
        expect(res.body.code).toBe('ERR_VALIDATION');
    });
});

// ─── GET /api/courses ──────────────────────────────────────────────────────────

describe('GET /api/courses', () => {
    it('should return an empty array when no courses exist', async () => {
        const res = await request(app).get('/api/courses');
        expect(res.status).toBe(200);
        expect(res.body).toEqual([]);
    });

    it('should return all courses', async () => {
        await Course.create([
            {
                courseCode: 'A-001',
                title: 'Course Alpha',
                instructor: 'Bob Builder',
                category: 'Tech',
                durationHrs: 5,
            },
            {
                courseCode: 'B-001',
                title: 'Course Beta',
                instructor: 'Carol White',
                category: 'Design',
                durationHrs: 3,
            },
        ]);
        const res = await request(app).get('/api/courses');
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(2);
    });

    it('should respect limit and offset query params', async () => {
        await Course.create([
            { courseCode: 'P-001', title: 'Page One', instructor: 'Instructor A', category: 'Tech', durationHrs: 1 },
            { courseCode: 'P-002', title: 'Page Two', instructor: 'Instructor B', category: 'Tech', durationHrs: 2 },
            { courseCode: 'P-003', title: 'Page Three', instructor: 'Instructor C', category: 'Tech', durationHrs: 3 },
        ]);
        const res = await request(app).get('/api/courses?limit=2&offset=0');
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(2);
    });
});

// ─── GET /api/courses/stats ────────────────────────────────────────────────────

describe('GET /api/courses/stats', () => {
    it('should return zero counts for all categories when DB is empty', async () => {
        const res = await request(app).get('/api/courses/stats');
        expect(res.status).toBe(200);
        expect(res.body).toEqual({
            Tech: 0,
            Design: 0,
            Business: 0,
            Marketing: 0,
        });
    });

    it('should correctly aggregate counts per category', async () => {
        await Course.create([
            { courseCode: 'T-001', title: 'Tech One', instructor: 'Instructor AA', category: 'Tech', durationHrs: 1 },
            { courseCode: 'T-002', title: 'Tech Two', instructor: 'Instructor BB', category: 'Tech', durationHrs: 2 },
            { courseCode: 'D-001', title: 'Design One', instructor: 'Instructor CC', category: 'Design', durationHrs: 3 },
        ]);
        const res = await request(app).get('/api/courses/stats');
        expect(res.status).toBe(200);
        expect(res.body.Tech).toBe(2);
        expect(res.body.Design).toBe(1);
        expect(res.body.Business).toBe(0);
        expect(res.body.Marketing).toBe(0);
    });

    it('should include all 4 categories even when some have zero courses', async () => {
        await Course.create({
            courseCode: 'M-001',
            title: 'Marketing Intro',
            instructor: 'Jane Doe',
            category: 'Marketing',
            durationHrs: 4,
        });
        const res = await request(app).get('/api/courses/stats');
        expect(res.status).toBe(200);
        const keys = Object.keys(res.body);
        expect(keys).toContain('Tech');
        expect(keys).toContain('Design');
        expect(keys).toContain('Business');
        expect(keys).toContain('Marketing');
        expect(res.body.Marketing).toBe(1);
        expect(res.body.Tech).toBe(0);
    });
});

// ─── GET /api/health ───────────────────────────────────────────────────────────

describe('GET /api/health', () => {
    it('should return 200 with db=connected when mongoose is connected', async () => {
        const res = await request(app).get('/api/health');
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('ok');
        expect(res.body.db).toBe('connected');
    });
});
