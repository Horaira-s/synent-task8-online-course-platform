import test from 'node:test';
import assert from 'node:assert/strict';
import User from '../src/models/User.js';
import { teacherOnly } from '../src/middleware/auth.js';
import { canManageCourse, isAssignedTeacher } from '../src/utils/courseAccess.js';
import { isCourseComplete } from '../src/utils/certificates.js';

test('only the teacher assigned to a course has teacher access', async () => {
  const course = { teacher: { toString: () => 'teacher-1' } };
  const assignedTeacher = { _id: 'teacher-1', role: 'teacher' };
  const otherTeacher = { _id: 'teacher-2', role: 'teacher' };
  const admin = { _id: 'admin-1', role: 'admin' };

  assert.equal(isAssignedTeacher(assignedTeacher, course), true);
  assert.equal(isAssignedTeacher(otherTeacher, course), false);
  assert.equal(isAssignedTeacher(admin, course), false);
  assert.equal(await canManageCourse(assignedTeacher, course), true);
  assert.equal(await canManageCourse(otherTeacher, course), false);
});

test('teacher accounts are valid users but student accounts cannot use teacher routes', () => {
  const teacher = new User({
    name: 'Course Teacher',
    email: 'teacher@example.test',
    password: 'valid-password',
    role: 'teacher'
  });
  assert.equal(teacher.validateSync(), undefined);

  const response = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
  let continued = false;

  teacherOnly({ user: { role: 'student' } }, response, () => {
    continued = true;
  });

  assert.equal(response.statusCode, 403);
  assert.equal(continued, false);

  teacherOnly({ user: teacher }, response, () => {
    continued = true;
  });

  assert.equal(continued, true);
});

test('course completion requires every lesson and never treats an empty course as complete', () => {
  const course = {
    modules: [
      { lessons: [{ _id: 'lesson-1' }, { _id: 'lesson-2' }] },
      { lessons: [{ _id: 'lesson-3' }] }
    ]
  };
  assert.equal(isCourseComplete({
    completedLessons: ['lesson-1', 'lesson-2']
  }, course), false);
  assert.equal(isCourseComplete({
    completedLessons: ['lesson-1', 'lesson-2', 'lesson-3']
  }, course), true);
  assert.equal(isCourseComplete({ completedLessons: [] }, { modules: [] }), false);
});
