import { Router } from 'express';
import {
  myEnrollments,
  enrolledCourseMaterials,
  completeLesson
} from '../controllers/enrollmentController.js';
import { protect } from '../middleware/auth.js';
const router = Router();
router.get('/me', protect, myEnrollments);
router.get('/course/:courseId', protect, enrolledCourseMaterials);
router.post('/:id/lessons/:lessonId/complete', protect, completeLesson);
export default router;
