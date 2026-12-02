
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock3 } from 'lucide-react';
import { imageFallback, money } from '../api';

export default function CourseCard({ course }) {
  const totalLessons =
    course.modules?.reduce(
      (total, module) => total + (module.lessons?.length || 0),
      0
    ) || 0;

  return (
    <article className="course-card">
      <Link
        to={`/courses/${course.slug}`}
        className="course-image"
      >
        <img
          src={course.thumbnail || imageFallback}
          onError={(e) => {
            e.currentTarget.src = imageFallback;
          }}
          alt={course.title || 'Course thumbnail'}
        />

        <span>{course.category}</span>
      </Link>

      <div className="course-card-body">
        <div className="course-meta">
          <span>{course.level}</span>

          <span>
            <Clock3 size={13} />
            {' '}{totalLessons} lessons
          </span>
        </div>

        <h3>
          <Link to={`/courses/${course.slug}`}>
            {course.title}
          </Link>
        </h3>

        <p>{course.subtitle}</p>

        <div className="course-card-bottom">
          <strong>{money(course.price)}</strong>

          <Link
            to={`/courses/${course.slug}`}
            aria-label={`View ${course.title}`}
          >
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>
    </article>
  );
}
