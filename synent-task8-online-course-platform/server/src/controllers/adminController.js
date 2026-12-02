import Course from '../models/Course.js';
import User from '../models/User.js';
import Enrollment from '../models/Enrollment.js';
import mongoose from 'mongoose';
import Assessment from '../models/Assessment.js';
import Challenge from '../models/Challenge.js';
import Certificate from '../models/Certificate.js';
import Project from '../models/Project.js';
import ProjectSubmission from '../models/ProjectSubmission.js';
import { unlink } from 'node:fs/promises';
import path from 'node:path';
import { privateUploadDirectory } from '../middleware/upload.js';

const slugify = value => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export async function createCourse(req, res, next) {
  try {
    const payload = { ...req.body, slug: slugify(req.body.slug || req.body.title || '') };
    if (!payload.title || !payload.description) return res.status(400).json({ message: 'Course title and description are required.' });
    const course = await Course.create(payload);
    res.status(201).json({ course });
  } catch (err) { next(err); }
}

export async function updateCourse(req, res, next) {
  try {
    const payload = { ...req.body };
    if (payload.title && !payload.slug) payload.slug = slugify(payload.title);
    const course = await Course.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    res.json({ course });
  } catch (err) { next(err); }
}

export async function deleteCourse(req, res, next) {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    const [assessments, challenges, projects] = await Promise.all([
      Assessment.find({ course: course._id }).select('attachment'),
      Challenge.find({ course: course._id }).select('attachment'),
      Project.find({ course: course._id }).select('_id')
    ]);
    const projectIds = projects.map(project => project._id);
    const submissions = await ProjectSubmission.find({
      project: { $in: projectIds }
    }).select('attachment');
    const attachments = [
      ...assessments.map(record => record.attachment),
      ...challenges.map(record => record.attachment),
      ...submissions.map(record => record.attachment)
    ].filter(Boolean);

    await Promise.all([
      Enrollment.deleteMany({ course: course._id }),
      Assessment.deleteMany({ course: course._id }),
      Challenge.deleteMany({ course: course._id }),
      Certificate.deleteMany({ course: course._id }),
      ProjectSubmission.deleteMany({ project: { $in: projectIds } }),
      Project.deleteMany({ course: course._id }),
      Course.deleteOne({ _id: course._id })
    ]);

    await Promise.all(attachments.map(async attachment => {
      try {
        await unlink(path.join(privateUploadDirectory, attachment.storageName));
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
    }));

    res.json({ message: 'Course and related learning records deleted.' });
  } catch (err) { next(err); }
}

export async function listUsers(req, res, next) {
  try {
    const users = await User.find().select('name email role isVerified createdAt').sort({ createdAt: -1 }).limit(200);
    res.json({ users });
  } catch (err) { next(err); }
}

export async function listTeachers(req, res, next) {
  try {
    const teachers = await User.find({ role: 'teacher' })
      .select('name email isVerified createdAt')
      .sort({ name: 1 });
    res.json({ teachers });
  } catch (err) { next(err); }
}

export async function listAdminCourses(req, res, next) {
  try {
    const courses = await Course.find().populate('teacher', 'name email')
      .sort({ title: 1 });
    res.json({ courses });
  } catch (err) { next(err); }
}

export async function createTeacher(req, res, next) {
  try {
    const { name, email, password } = req.body || {};
    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      password.length < 8
    ) {
      return res.status(400).json({
        message: 'Name, email and a password of at least 8 characters are required.'
      });
    }

    const teacher = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'teacher',
      isVerified: true
    });

    res.status(201).json({
      teacher: {
        id: teacher._id,
        name: teacher.name,
        email: teacher.email,
        role: teacher.role
      }
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    next(err);
  }
}

export async function assignCourseTeacher(req, res, next) {
  try {
    const { teacherId } = req.body || {};
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found.' });

    if (teacherId) {
      if (!mongoose.Types.ObjectId.isValid(teacherId)) {
        return res.status(400).json({ message: 'Invalid teacher account.' });
      }
      const teacher = await User.findOne({ _id: teacherId, role: 'teacher' });
      if (!teacher) return res.status(404).json({ message: 'Teacher not found.' });
      course.teacher = teacher._id;
      course.instructor = teacher.name;
    } else {
      course.teacher = null;
    }

    await course.save();
    res.json({ course });
  } catch (err) { next(err); }
}

export async function listEnrollments(req, res, next) {
  try {
    const enrollments = await Enrollment.find().populate('user', 'name email').populate('course', 'title price')
      .sort({ createdAt: -1 }).limit(300);
    res.json({ enrollments });
  } catch (err) { next(err); }
}
