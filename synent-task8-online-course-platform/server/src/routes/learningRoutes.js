import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import {
  createChallenge,
  downloadAssessment,
  downloadCertificate,
  downloadChallengeAttachment,
  downloadSubmissionAttachment,
  listAssessments,
  listCertificates,
  listChallenges,
  listMyProjectSubmissions,
  listProjects,
  submitProject
} from '../controllers/learningController.js';

const router = Router();

router.get('/projects', listProjects);
router.get('/assessments', protect, listAssessments);
router.get('/challenges', protect, listChallenges);
router.post('/challenges', protect, upload.single('file'), createChallenge);
router.get('/certificates', protect, listCertificates);
router.get('/certificates/:id/download', protect, downloadCertificate);
router.get('/my-project-submissions', protect, listMyProjectSubmissions);
router.post('/projects/:projectId/submissions', protect, upload.single('file'), submitProject);
router.get('/assessments/:id/file', protect, downloadAssessment);
router.get('/challenges/:id/file', protect, downloadChallengeAttachment);
router.get('/submissions/:id/file', protect, downloadSubmissionAttachment);

export default router;
