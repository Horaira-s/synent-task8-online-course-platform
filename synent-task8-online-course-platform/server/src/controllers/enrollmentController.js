import Enrollment from '../models/Enrollment.js';
import Course from '../models/Course.js';
import { issueCertificateIfComplete } from '../utils/certificates.js';
import { coursePreview } from '../utils/coursePresentation.js';
import mongoose from 'mongoose';

export async function myEnrollments(req, res, next) {
  try {
    const enrollments = await Enrollment.find({ user: req.user._id, paymentStatus: { $in: ['paid', 'free'] } })
      .populate('course').sort({ enrolledAt: -1 });
    const data = enrollments.map(item => {
      const course = item.course;
      const total = course.modules.reduce((sum, mod) => sum + mod.lessons.length, 0);
      const completed = item.completedLessons.length;
      return {
        ...item.toObject(),
        course: coursePreview(course),
        progress: total ? Math.round(completed / total * 100) : 0,
        totalLessons: total
      };
    });
    res.json({ enrollments: data });
  } catch (err) { next(err); }
}

export async function enrolledCourseMaterials(req, res, next) {
  try {
    const { courseId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(404).json({ message: 'Enrolled course not found.' });
    }

    const enrollment = await Enrollment.findOne({
      user: req.user._id,
      course: courseId,
      paymentStatus: { $in: ['paid', 'free'] }
    }).populate('course');

    if (!enrollment?.course) {
      return res.status(404).json({ message: 'Enrolled course not found.' });
    }

    const total = enrollment.course.modules.reduce(
      (sum, module) => sum + module.lessons.length,
      0
    );
    const completed = enrollment.completedLessons.length;
    res.json({
      enrollment: {
        ...enrollment.toObject(),
        progress: total ? Math.round(completed / total * 100) : 0,
        totalLessons: total
      }
    });
  } catch (err) { next(err); }
}

export async function completeLesson(req, res, next) {
  try {
    const { id, lessonId } = req.params;
    const enrollment = await Enrollment.findOne({ _id: id, user: req.user._id, paymentStatus: { $in: ['paid', 'free'] } });
    if (!enrollment) return res.status(404).json({ message: 'Enrollment not found.' });
    const course = await Course.findById(enrollment.course);
    const validLesson = course?.modules.some(module => module.lessons.some(lesson => lesson._id.toString() === lessonId));
    if (!validLesson) return res.status(404).json({ message: 'Lesson not found in this course.' });
    if (!enrollment.completedLessons.some(value => value.toString() === lessonId)) {
      enrollment.completedLessons.push(lessonId);
      await enrollment.save();
    }
    const certificate = await issueCertificateIfComplete(enrollment, course);
    res.json({
      message: 'Lesson marked as completed.',
      completedLessons: enrollment.completedLessons,
      certificateIssued: Boolean(certificate)
    });
  } catch (err) { next(err); }
}
