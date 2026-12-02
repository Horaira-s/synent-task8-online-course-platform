import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogCourses, catalogCounts } from '../src/data/courseCatalog.js';

test('catalog includes at least 15 free and 10 paid courses priced in BDT', () => {
  assert.ok(catalogCounts.free >= 15);
  assert.ok(catalogCounts.paid >= 10);
  assert.ok(catalogCourses.every(course => Number.isInteger(course.price) && course.price >= 0));
  assert.ok(catalogCourses.filter(course => course.price > 0).every(course => course.price >= 10));
});

test('catalog slugs are unique and every course has a two-module curriculum', () => {
  const slugs = catalogCourses.map(course => course.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  assert.ok(catalogCourses.every(course =>
    course.modules.length === 2 &&
    course.modules.every(module =>
      module.lessons.length > 0 &&
      module.lessons.every(lesson => lesson.description.length > 0)
    )
  ));
});
