import Course from '../models/Course.js';
import Assessment from '../models/Assessment.js';
import Challenge from '../models/Challenge.js';
import Project from '../models/Project.js';
import ProjectSubmission from '../models/ProjectSubmission.js';
import { fileDetails, removeUploadedFile } from '../middleware/upload.js';
import {
  canManageCourse,
  coursesVisibleToTeacher,
  isAssignedTeacher
} from '../utils/courseAccess.js';

export async function listTeachingCourses(req, res, next) {
  try {
    const courses = await coursesVisibleToTeacher(req.user);
    res.json({ courses });
  } catch (err) { next(err); }
}

export async function listAssessments(req, res, next) {
  try {
    const courses = await coursesVisibleToTeacher(req.user);
    const assessments = await Assessment.find({
      course: { $in: courses.map(course => course._id) }
    }).populate('course', 'title').sort({ createdAt: -1 });
    res.json({ assessments });
  } catch (err) { next(err); }
}

export async function createAssessment(req, res, next) {
  try {
    const { courseId, title, type, description = '', dueDate = '' } = req.body || {};
    if (!courseId || typeof title !== 'string' || !title.trim()) {
      await removeUploadedFile(req.file);
      return res.status(400).json({ message: 'A course and assessment title are required.' });
    }
    if (!['assignment', 'quiz'].includes(type)) {
      await removeUploadedFile(req.file);
      return res.status(400).json({ message: 'Assessment type must be assignment or quiz.' });
    }

    const course = await Course.findById(courseId);
    if (!course || !(await canManageCourse(req.user, course))) {
      await removeUploadedFile(req.file);
      return res.status(403).json({ message: 'You are not assigned to this course.' });
    }
    const parsedDate = dueDate ? new Date(dueDate) : null;
    if (dueDate && Number.isNaN(parsedDate.getTime())) {
      await removeUploadedFile(req.file);
      return res.status(400).json({ message: 'Enter a valid due date.' });
    }

    const assessment = await Assessment.create({
      course: course._id,
      teacher: req.user._id,
      title: title.trim(),
      type,
      description: typeof description === 'string' ? description.trim() : '',
      dueDate: parsedDate,
      attachment: fileDetails(req.file)
    });
    res.status(201).json({ assessment });
  } catch (err) {
    await removeUploadedFile(req.file);
    next(err);
  }
}

export async function listChallenges(req, res, next) {
  try {
    const courses = await coursesVisibleToTeacher(req.user);
    const challenges = await Challenge.find({
      course: { $in: courses.map(course => course._id) }
    }).populate('course', 'title').populate('student', 'name email')
      .sort({ createdAt: -1 });
    res.json({ challenges });
  } catch (err) { next(err); }
}

export async function updateChallengeStatus(req, res, next) {
  try {
    const challenge = await Challenge.findById(req.params.id).populate('course');
    if (!challenge) return res.status(404).json({ message: 'Challenge not found.' });
    if (!isAssignedTeacher(req.user, challenge.course)) {
      return res.status(403).json({ message: 'You are not assigned to this course.' });
    }
    if (!['open', 'resolved'].includes(req.body?.status)) {
      return res.status(400).json({ message: 'Status must be open or resolved.' });
    }
    challenge.status = req.body.status;
    await challenge.save();
    res.json({ challenge });
  } catch (err) { next(err); }
}

export async function listProjects(req, res, next) {
  try {
    const courses = await coursesVisibleToTeacher(req.user);
    const projects = await Project.find({
      course: { $in: courses.map(course => course._id) }
    }).populate('course', 'title').sort({ createdAt: -1 });
    res.json({ projects });
  } catch (err) { next(err); }
}

export async function createProject(req, res, next) {
  try {
    const { courseId, title, description, instructions = '' } = req.body || {};
    if (
      !courseId ||
      typeof title !== 'string' ||
      !title.trim() ||
      typeof description !== 'string' ||
      !description.trim()
    ) {
      return res.status(400).json({
        message: 'A course, project title and description are required.'
      });
    }
    const course = await Course.findById(courseId);
    if (!course || !(await canManageCourse(req.user, course))) {
      return res.status(403).json({ message: 'You are not assigned to this course.' });
    }
    const project = await Project.create({
      course: course._id,
      teacher: req.user._id,
      title: title.trim(),
      description: description.trim(),
      instructions: typeof instructions === 'string' ? instructions.trim() : ''
    });
    res.status(201).json({ project });
  } catch (err) { next(err); }
}

export async function listProjectSubmissions(req, res, next) {
  try {
    const projects = await Project.find({
      course: {
        $in: (await coursesVisibleToTeacher(req.user)).map(course => course._id)
      }
    }).select('_id');
    const submissions = await ProjectSubmission.find({
      project: { $in: projects.map(project => project._id) }
    }).populate({
      path: 'project',
      select: 'title course',
      populate: { path: 'course', select: 'title' }
    }).populate('student', 'name email').sort({ submittedAt: -1 });
    res.json({ submissions });
  } catch (err) { next(err); }
}
