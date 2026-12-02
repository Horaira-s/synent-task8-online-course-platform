import test from 'node:test';
import assert from 'node:assert/strict';
import { coursePreview } from '../src/utils/coursePresentation.js';

test('public course previews include the syllabus but not lesson materials', () => {
  const preview = coursePreview({
    _id: 'course-1',
    title: 'Example course',
    modules: [{
      _id: 'module-1',
      title: 'Foundations',
      lessons: [{
        _id: 'lesson-1',
        title: 'First lesson',
        duration: '10 min',
        description: 'Enrolled learners only',
        videoUrl: 'https://example.test/lesson.mp4'
      }]
    }]
  });

  assert.equal(preview.modules[0].title, 'Foundations');
  assert.equal(preview.modules[0].lessons[0].title, 'First lesson');
  assert.equal('description' in preview.modules[0].lessons[0], false);
  assert.equal('videoUrl' in preview.modules[0].lessons[0], false);
});
