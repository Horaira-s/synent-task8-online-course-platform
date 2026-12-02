
import React, { useEffect, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { api } from '../api';
import CourseCard from '../components/CourseCard';

function CourseGroup({ title, courses }) {
  if (!courses.length) return null;

  return (
    <section className="catalog-group" aria-label={title}>
      <div className="section-heading">
        <div>
          <h2>{title}</h2>
          <p>{courses.length} courses</p>
        </div>
      </div>
      <div className="course-grid">
        {courses.map(course => (
          <CourseCard key={course._id} course={course} />
        ))}
      </div>
    </section>
  );
}

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const [type, setType] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError('');

        const params = new URLSearchParams({
          search,
          category,
          level,
          type
        });

        const data = await api(`/courses?${params.toString()}`);

        setCourses(data.courses || []);
      } catch (e) {
        setError(e.message || 'Unable to load courses.');
        setCourses([]);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [search, category, level, type]);

  return (
    <main className="page-shell container">
      <div className="page-heading">
        <div className="eyebrow dark">THE COURSE LIBRARY</div>

        <h1>
          Find your next <em>skill.</em>
        </h1>

        <p>
          Browse free and paid computer science and software courses separately.
          Paid course prices are shown in Bangladeshi taka (BDT).
        </p>
      </div>

      <div className="filter-bar">
        <label className="search-box">
          <Search size={18} />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses, topics or skills..."
          />
        </label>

        <label className="select-filter">
          <SlidersHorizontal size={16} />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            <option value="CSE & IT">CSE &amp; IT</option>
            <option value="Programming">Programming</option>
            <option value="Web Development">Web Development</option>
            <option value="Software Engineering">Software Engineering</option>
            <option value="Data Science & AI">Data Science &amp; AI</option>
            <option value="Data Science">Data Science</option>
            <option value="Design">Design</option>
            <option value="Cybersecurity">Cybersecurity</option>
            <option value="Cloud & DevOps">Cloud &amp; DevOps</option>
            <option value="Mobile Development">Mobile Development</option>
            <option value="Database & Networking">Database &amp; Networking</option>
          </select>
        </label>

        <select
          className="level-filter"
          value={type}
          onChange={(e) => setType(e.target.value)}
          aria-label="Filter by price"
        >
          <option value="">Free and paid</option>
          <option value="free">Free courses</option>
          <option value="paid">Paid courses</option>
        </select>

        <select
          className="level-filter"
          value={level}
          onChange={(e) => setLevel(e.target.value)}
        >
          <option value="">All levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>

      {loading ? (
        <div className="empty-state">
          Loading courses...
        </div>
      ) : error ? (
        <div className="notice error">{error}</div>
      ) : courses.length > 0 ? (
        <>
          <CourseGroup
            title="Free Courses"
            courses={courses.filter(course => course.price === 0)}
          />
          <CourseGroup
            title="Paid Courses"
            courses={courses.filter(course => course.price > 0)}
          />
        </>
      ) : (
        <div className="empty-state">
          No courses match your filters. Try another search.
        </div>
      )}
    </main>
  );
}
