import { randomUUID } from 'node:crypto';
import Certificate from '../models/Certificate.js';

export function isCourseComplete(enrollment, course) {
  const lessonIds = course.modules.flatMap(module =>
    module.lessons.map(lesson => lesson._id.toString())
  );
  if (!lessonIds.length) return false;

  const completed = new Set(enrollment.completedLessons.map(id => id.toString()));
  return lessonIds.every(id => completed.has(id));
}

export async function issueCertificateIfComplete(enrollment, course) {
  if (!isCourseComplete(enrollment, course)) return null;

  return Certificate.findOneAndUpdate(
    { user: enrollment.user, course: course._id },
    {
      $setOnInsert: {
        user: enrollment.user,
        course: course._id,
        certificateNumber: randomUUID().toUpperCase()
      }
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
}
