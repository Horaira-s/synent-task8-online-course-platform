import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';

export async function coursesVisibleToTeacher(user) {
  const filter = user.role === 'admin' ? {} : { teacher: user._id };
  return Course.find(filter).select('_id title slug teacher');
}

export async function canManageCourse(user, course) {
  return user.role === 'admin' ||
    (user.role === 'teacher' && course.teacher?.toString() === user._id.toString());
}

export function isAssignedTeacher(user, course) {
  const teacherId = course.teacher?._id || course.teacher;
  return user.role === 'teacher' && teacherId?.toString() === user._id.toString();
}

export async function hasActiveEnrollment(userId, courseId) {
  return Enrollment.exists({
    user: userId,
    course: courseId,
    paymentStatus: { $in: ['paid', 'free'] }
  });
}
