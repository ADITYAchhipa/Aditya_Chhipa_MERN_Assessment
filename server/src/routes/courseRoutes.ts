import { Router } from 'express';
import * as courseController from '../controllers/courseController';

const router = Router();

// NOTE: /stats MUST be defined before /:id to avoid "stats" being treated as an id param
router.get('/stats', courseController.getCategoryStats);
router.get('/', courseController.listCourses);
router.post('/', courseController.createCourse);
router.delete('/:id', courseController.deleteCourse);

export default router;
