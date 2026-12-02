import { Router } from 'express';
import { protect, teacherOnly } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import {
  createAssessment,
  createProject,
  listAssessments,
  listChallenges,
  listProjectSubmissions,
  listProjects,
  listTeachingCourses,
  updateChallengeStatus
} from '../controllers/teacherController.js';

const router = Router();
router.use(protect, teacherOnly);

router.get('/courses', listTeachingCourses);
router.get('/assessments', listAssessments);
router.post('/assessments', upload.single('file'), createAssessment);
router.get('/challenges', listChallenges);
router.patch('/challenges/:id', updateChallengeStatus);
router.get('/projects', listProjects);
router.post('/projects', createProject);
router.get('/submissions', listProjectSubmissions);

export default router;
