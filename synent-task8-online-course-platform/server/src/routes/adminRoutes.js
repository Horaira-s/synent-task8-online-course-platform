import { Router } from 'express';
import { protect, adminOnly } from '../middleware/auth.js';
import {
  createCourse,
  updateCourse,
  deleteCourse,
  listUsers,
  listEnrollments,
  listTeachers,
  listAdminCourses,
  createTeacher,
  assignCourseTeacher
} from '../controllers/adminController.js';
const router = Router();
router.use(protect, adminOnly);
router.get('/users', listUsers);
router.get('/enrollments', listEnrollments);
router.get('/teachers', listTeachers);
router.get('/courses', listAdminCourses);
router.post('/teachers', createTeacher);
router.patch('/courses/:id/teacher', assignCourseTeacher);
router.post('/courses', createCourse);
router.patch('/courses/:id', updateCourse);
router.delete('/courses/:id', deleteCourse);
export default router;
