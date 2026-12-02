import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';
import Assessment from '../models/Assessment.js';
import Certificate from '../models/Certificate.js';
import Challenge from '../models/Challenge.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Project from '../models/Project.js';
import ProjectSubmission from '../models/ProjectSubmission.js';
import {
  privateUploadDirectory,
  fileDetails,
  removeUploadedFile
} from '../middleware/upload.js';
import {
  canManageCourse,
  hasActiveEnrollment,
  isAssignedTeacher
} from '../utils/courseAccess.js';
import {
  isCourseComplete,
  issueCertificateIfComplete
} from '../utils/certificates.js';

const activeEnrollmentFilter = userId => ({
  user: userId,
  paymentStatus: { $in: ['paid', 'free'] }
});

function sendFile(res, next, attachment) {
  if (!attachment) return res.status(404).json({ message: 'No file is attached.' });
  const filePath = path.join(privateUploadDirectory, attachment.storageName);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ message: 'The file is no longer available.' });
  }
  res.download(filePath, attachment.originalName, error => {
    if (error && !res.headersSent) next(error);
  });
}

export async function listAssessments(req, res, next) {
  try {
    const enrollments = await Enrollment.find(activeEnrollmentFilter(req.user._id))
      .select('course');
    const assessments = await Assessment.find({
      course: { $in: enrollments.map(enrollment => enrollment.course) }
    }).populate('course', 'title').sort({ dueDate: 1, createdAt: -1 });
    res.json({ assessments });
  } catch (err) { next(err); }
}

export async function listChallenges(req, res, next) {
  try {
    const challenges = await Challenge.find({ student: req.user._id })
      .populate('course', 'title').sort({ createdAt: -1 });
    res.json({ challenges });
  } catch (err) { next(err); }
}

export async function createChallenge(req, res, next) {
  try {
    const { courseId, message = '' } = req.body || {};
    if (!courseId || typeof message !== 'string' || (!message.trim() && !req.file)) {
      await removeUploadedFile(req.file);
      return res.status(400).json({
        message: 'Choose a course and include a message or file.'
      });
    }
    const course = await Course.findById(courseId);
    if (!course || !(await hasActiveEnrollment(req.user._id, courseId))) {
      await removeUploadedFile(req.file);
      return res.status(403).json({ message: 'You must be enrolled in that course to contact its teacher.' });
    }
    const challenge = await Challenge.create({
      course: course._id,
      student: req.user._id,
      message: message.trim(),
      attachment: fileDetails(req.file)
    });
    res.status(201).json({ challenge });
  } catch (err) {
    await removeUploadedFile(req.file);
    next(err);
  }
}

export async function listProjects(req, res, next) {
  try {
    const publicCourses = await Course.find({ published: true }).select('_id');
    const projects = await Project.find({
      course: { $in: publicCourses.map(course => course._id) }
    }).populate('course', 'title slug')
      .populate('teacher', 'name').sort({ createdAt: -1 });
    res.json({ projects });
  } catch (err) { next(err); }
}

export async function listMyProjectSubmissions(req, res, next) {
  try {
    const submissions = await ProjectSubmission.find({ student: req.user._id })
      .populate({
        path: 'project',
        select: 'title course',
        populate: { path: 'course', select: 'title' }
      }).sort({ submittedAt: -1 });
    res.json({ submissions });
  } catch (err) { next(err); }
}

export async function submitProject(req, res, next) {
  try {
    const { link = '', description = '' } = req.body || {};
    if (
      typeof link !== 'string' ||
      typeof description !== 'string' ||
      (!req.file && !link.trim() && !description.trim())
    ) {
      await removeUploadedFile(req.file);
      return res.status(400).json({
        message: 'Upload a project file, enter a link, or add a description.'
      });
    }
    if (link.trim()) {
      let parsedLink;
      try {
        parsedLink = new URL(link.trim());
      } catch {
        await removeUploadedFile(req.file);
        return res.status(400).json({ message: 'Enter a valid project URL.' });
      }
      if (!['http:', 'https:'].includes(parsedLink.protocol)) {
        await removeUploadedFile(req.file);
        return res.status(400).json({ message: 'Project links must use HTTP or HTTPS.' });
      }
    }

    const project = await Project.findById(req.params.projectId);
    if (!project) {
      await removeUploadedFile(req.file);
      return res.status(404).json({ message: 'Project not found.' });
    }
    const enrollment = await Enrollment.findOne({
      ...activeEnrollmentFilter(req.user._id),
      course: project.course
    });
    if (!enrollment) {
      await removeUploadedFile(req.file);
      return res.status(403).json({ message: 'Enroll in this project course to submit your work.' });
    }
    const course = await Course.findById(project.course);
    if (!isCourseComplete(enrollment, course)) {
      await removeUploadedFile(req.file);
      return res.status(403).json({
        message: 'Complete every lesson in the course before submitting this project.'
      });
    }

    const submission = await ProjectSubmission.create({
      project: project._id,
      student: req.user._id,
      attachment: fileDetails(req.file),
      link: link.trim(),
      description: description.trim()
    });
    res.status(201).json({ submission });
  } catch (err) {
    await removeUploadedFile(req.file);
    next(err);
  }
}

export async function listCertificates(req, res, next) {
  try {
    const enrollments = await Enrollment.find(activeEnrollmentFilter(req.user._id));
    for (const enrollment of enrollments) {
      const course = await Course.findById(enrollment.course);
      if (course) await issueCertificateIfComplete(enrollment, course);
    }
    const certificates = await Certificate.find({ user: req.user._id })
      .populate('course', 'title instructor').sort({ issuedAt: -1 });
    res.json({ certificates });
  } catch (err) { next(err); }
}

export async function downloadCertificate(req, res, next) {
  try {
    const certificate = await Certificate.findOne({
      _id: req.params.id,
      user: req.user._id
    }).populate('course', 'title').populate('user', 'name');
    if (!certificate) return res.status(404).json({ message: 'Certificate not found.' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="certificate-${certificate.certificateNumber}.pdf"`
    );
    const document = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 56 });
    document.pipe(res);
    document.lineWidth(3).strokeColor('#84be4a')
      .rect(28, 28, 786, 539).stroke();
    document.moveDown(2);
    document.fillColor('#183026').font('Helvetica-Bold').fontSize(17)
      .text('NEXA ACADEMY', { align: 'center', characterSpacing: 3 });
    document.moveDown(1.5);
    document.fontSize(31).text('CERTIFICATE OF COMPLETION', { align: 'center' });
    document.moveDown(1.2);
    document.fillColor('#66736a').font('Helvetica').fontSize(16)
      .text('This certificate is awarded to', { align: 'center' });
    document.moveDown(0.6);
    document.fillColor('#183026').font('Helvetica-Bold').fontSize(29)
      .text(certificate.user.name, { align: 'center' });
    document.moveDown(0.6);
    document.fillColor('#66736a').font('Helvetica').fontSize(16)
      .text('for successfully completing', { align: 'center' });
    document.moveDown(0.5);
    document.fillColor('#5b9634').font('Helvetica-Bold').fontSize(22)
      .text(certificate.course.title, { align: 'center' });
    document.moveDown(1.5);
    document.fillColor('#66736a').font('Helvetica').fontSize(11)
      .text(`Issued ${certificate.issuedAt.toLocaleDateString()}  |  Certificate ${certificate.certificateNumber}`, {
        align: 'center'
      });
    document.end();
  } catch (err) { next(err); }
}

export async function downloadAssessment(req, res, next) {
  try {
    const assessment = await Assessment.findById(req.params.id).populate('course');
    if (!assessment) return res.status(404).json({ message: 'Assessment not found.' });
    const allowed = await canManageCourse(req.user, assessment.course) ||
      await hasActiveEnrollment(req.user._id, assessment.course._id);
    if (!allowed) return res.status(403).json({ message: 'You do not have access to this course file.' });
    sendFile(res, next, assessment.attachment);
  } catch (err) { next(err); }
}

export async function downloadChallengeAttachment(req, res, next) {
  try {
    const challenge = await Challenge.findById(req.params.id)
      .populate('course').populate('student', '_id');
    if (!challenge) return res.status(404).json({ message: 'Challenge not found.' });
    const isStudent = challenge.student._id.toString() === req.user._id.toString();
    if (!isStudent && !isAssignedTeacher(req.user, challenge.course)) {
      return res.status(403).json({ message: 'You do not have access to this challenge file.' });
    }
    sendFile(res, next, challenge.attachment);
  } catch (err) { next(err); }
}

export async function downloadSubmissionAttachment(req, res, next) {
  try {
    const submission = await ProjectSubmission.findById(req.params.id)
      .populate('student', '_id')
      .populate({ path: 'project', populate: { path: 'course' } });
    if (!submission) return res.status(404).json({ message: 'Submission not found.' });
    const isStudent = submission.student._id.toString() === req.user._id.toString();
    if (!isStudent && !isAssignedTeacher(req.user, submission.project.course)) {
      return res.status(403).json({ message: 'You do not have access to this submission file.' });
    }
    sendFile(res, next, submission.attachment);
  } catch (err) { next(err); }
}
