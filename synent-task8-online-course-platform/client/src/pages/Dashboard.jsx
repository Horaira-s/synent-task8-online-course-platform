import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Gamepad2,
  LogOut,
  Monitor,
  Palette,
  Search,
  Smartphone
} from 'lucide-react';

import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import DashboardSidebar from '../components/DashboardSidebar';

function getCourseIcon(category = '') {
  const normalized = category.toLowerCase();

  if (normalized.includes('game')) return Gamepad2;
  if (normalized.includes('design') || normalized.includes('ui')) return Palette;
  if (normalized.includes('mobile') || normalized.includes('app')) return Smartphone;
  if (normalized.includes('web') || normalized.includes('development')) return Monitor;
  return BookOpen;
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [enrollments, setEnrollments] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [courseLoadError, setCourseLoadError] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const profileTriggerRef = useRef(null);

  const refresh = async () => {
    try {
      setError('');

      const data = await api('/enrollments/me');
      setEnrollments(data.enrollments || []);
    } catch (e) {
      setError(e.message || 'Unable to load your courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();

    api('/courses')
      .then(data => {
        setAvailableCourses(data.courses || []);
      })
      .catch(courseError => {
        console.error('Failed to load available courses:', courseError);
        setCourseLoadError('Available courses could not be loaded right now.');
      });
  }, []);

  useEffect(() => {
    if (!profileOpen) return undefined;

    const closeOnOutsideClick = event => {
      if (!profileRef.current?.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    const closeOnEscape = event => {
      if (event.key === 'Escape') {
        setProfileOpen(false);
        profileTriggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);

    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [profileOpen]);

  const complete = async (enrollment, lessonId) => {
    try {
      setError('');

      await api(
        `/enrollments/${enrollment._id}/lessons/${lessonId}/complete`,
        { method: 'POST' }
      );

      await refresh();
    } catch (e) {
      setError(e.message || 'Unable to update lesson progress.');
    }
  };

  const totalCompleted = enrollments.reduce(
    (total, enrollment) =>
      total + (enrollment.completedLessons?.length || 0),
    0
  );
  const averageProgress = enrollments.length
    ? Math.round(
        enrollments.reduce(
          (total, enrollment) => total + (enrollment.progress || 0),
          0
        ) / enrollments.length
      )
    : 0;
  const visibleEnrollments = useMemo(
    () => enrollments.filter(enrollment =>
      enrollment.course?.title?.toLowerCase().includes(search.toLowerCase())
    ),
    [enrollments, search]
  );
  const visibleAvailableCourses = useMemo(
    () => availableCourses.filter(course =>
      course.title?.toLowerCase().includes(search.toLowerCase())
    ),
    [availableCourses, search]
  );
  const upcomingLessons = enrollments.flatMap(enrollment => {
    const completedLessons = enrollment.completedLessons || [];

    return (enrollment.course?.modules || []).flatMap(module =>
      (module.lessons || [])
        .filter(lesson =>
          !completedLessons.some(id => id === lesson._id)
        )
        .map(lesson => ({ enrollment, lesson }))
    );
  }).slice(0, 2);
  const categories = [...new Set(
    enrollments
      .map(enrollment => enrollment.course?.category)
      .filter(Boolean)
  )];

  const signOut = () => {
    setProfileOpen(false);
    logout();
    navigate('/');
  };

  return (
    <main className="study-home">
      <DashboardSidebar
        active="Dashboard"
        isTeacher={user?.role === 'teacher'}
      />

      <div className="study-main">
        <header className="study-topbar">
          <label className="study-search">
            <Search size={20} strokeWidth={1.6} />
            <input
              type="search"
              placeholder="search..."
              aria-label="Search enrolled courses"
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
          </label>
          <div className="study-profile-menu" ref={profileRef}>
            <button
              type="button"
              id="study-profile-trigger"
              className="study-profile-trigger"
              aria-label="Open profile menu"
              aria-haspopup="menu"
              aria-expanded={profileOpen}
              aria-controls="study-profile-dropdown"
              ref={profileTriggerRef}
              onClick={() => setProfileOpen(open => !open)}
            >
              <span className="study-profile-avatar" aria-hidden="true">
                {(user?.name || 'S').charAt(0).toUpperCase()}
              </span>
              <span className="study-profile-trigger-copy">
                <b>{user?.name?.split(' ')[0] || 'Profile'}</b>
                <small>My profile</small>
              </span>
              <ChevronDown size={16} aria-hidden="true" />
            </button>

            {profileOpen && (
              <div
                className="study-profile-dropdown"
                id="study-profile-dropdown"
                role="menu"
                aria-labelledby="study-profile-trigger"
              >
                <div className="study-profile-details">
                  <b>{user?.name || 'Learner'}</b>
                  <span>{user?.email}</span>
                </div>
                <button
                  type="button"
                  className="study-profile-signout"
                  role="menuitem"
                  onClick={signOut}
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="study-content">
          {error && <div className="notice error" role="alert">{error}</div>}

          <section className="study-welcome">
            <div>
              <span className="study-welcome-eyebrow">YOUR LEARNING SPACE</span>
              <h1>Welcome back, {user?.name?.split(' ')[0] || 'Learner'}!</h1>
              <p>Keep building your skills, one lesson at a time.</p>
            </div>
            <Link to="/courses" className="study-welcome-action">Explore courses</Link>
          </section>

          <section className="study-stats" aria-label="Learning overview">
            <article className="study-stat-card">
              <span>Total Enrolled</span>
              <strong><BookOpen size={18} /></strong>
              <small>{loading || error ? '—' : enrollments.length}</small>
            </article>
            <article className="study-stat-card">
              <span>Completed</span>
              <strong><CheckCircle2 size={18} /></strong>
              <small>{loading || error ? '—' : totalCompleted}</small>
            </article>
            <article className="study-stat-card">
              <span>Average Progress</span>
              <strong><CheckCircle2 size={18} /></strong>
              <small>{loading || error ? '—' : `${averageProgress}%`}</small>
            </article>
          </section>

          <section className="study-course-layout" id="recent-courses">
            <div className="study-course-main">
              <h2>{enrollments.length ? 'Recent enrolled course' : 'Courses for you'}</h2>
              {loading ? (
                <div className="study-course-empty">Loading your courses...</div>
              ) : visibleEnrollments.length ? (
                <div className="study-course-cards">
                  {visibleEnrollments.slice(0, 2).map(enrollment => {
                    const course = enrollment.course;
                    if (!course) return null;

                    const Icon = getCourseIcon(course.category);
                    const lessonCount = (course.modules || []).reduce(
                      (total, module) => total + (module.lessons?.length || 0),
                      0
                    );
                    const progress = enrollment.progress || 0;

                    return (
                      <article className="study-course-card" key={enrollment._id}>
                        <Link to={`/courses/${course.slug}`} className="study-course-icon">
                          <Icon size={19} />
                        </Link>
                        <h3>
                          <Link to={`/courses/${course.slug}`}>{course.title}</Link>
                        </h3>
                        <div className="study-progress-row">
                          <span className="study-progress-track">
                            <span style={{ width: `${progress}%` }} />
                          </span>
                          <small>{progress}% · {lessonCount} lessons</small>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : !enrollments.length ? (
                <>
                  <div className="study-course-empty">
                    <span>Your profile is ready. Enroll in a course to start tracking your progress.</span>
                    <Link to="/courses" className="study-empty-action">Browse all courses</Link>
                  </div>
                  {courseLoadError ? (
                    <p className="study-load-error" role="status">{courseLoadError}</p>
                  ) : visibleAvailableCourses.length ? (
                    <div className="study-course-cards study-recommendations">
                      {visibleAvailableCourses.slice(0, 2).map(course => {
                        const Icon = getCourseIcon(course.category);
                        const lessonCount = (course.modules || []).reduce(
                          (total, module) => total + (module.lessons?.length || 0),
                          0
                        );

                        return (
                          <Link
                            to={`/courses/${course.slug}`}
                            className="study-course-card study-recommend-card"
                            key={course._id}
                          >
                            <span className="study-course-icon"><Icon size={19} /></span>
                            <h3>{course.title}</h3>
                            <small>{course.category} · {lessonCount} lessons</small>
                            <span className="study-recommend-link">View course</span>
                          </Link>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="study-course-empty">
                      {search ? 'No courses match your search.' : 'No courses are available yet.'}
                    </div>
                  )}
                </>
              ) : (
                <div className="study-course-empty">
                  No enrolled courses match your search.
                </div>
              )}

              <section className="study-lower-grid">
                <div className="study-classes">
                  <div className="study-subheading">
                    <h2>Recent enrolled class</h2>
                    <div className="study-class-actions">
                      <span>All</span>
                      <Link to="/courses" aria-label="Browse courses"><span>+</span></Link>
                    </div>
                  </div>
                  {visibleEnrollments.slice(0, 2).map(enrollment => {
                    const course = enrollment.course;
                    if (!course) return null;

                    const Icon = getCourseIcon(course.category);

                    return (
                      <article className="study-class-card" key={enrollment._id}>
                        <Link to={`/courses/${course.slug}`} className="study-class-icon">
                          <Icon size={23} />
                        </Link>
                        <span className="study-class-info">
                          <b>{course.title}</b>
                          <small>
                            <BookOpen size={12} /> {course.modules?.length || 0} Modules
                            <CheckCircle2 size={12} /> {enrollment.progress || 0}% complete
                          </small>
                          <Link
                            className="study-recommend-link"
                            to={`/dashboard/lessons/${course._id}`}
                          >
                            Open course materials
                          </Link>
                        </span>
                      </article>
                    );
                  })}
                  {!loading && !visibleEnrollments.length && !error && (
                    <Link to="/courses" className="study-class-empty">
                      Browse the course library to find your next class.
                    </Link>
                  )}
                </div>

                <div className="study-upcoming" id="upcoming-class">
                  <h2>Upcoming lessons</h2>
                  {upcomingLessons.map(({ enrollment, lesson }) => (
                    <article className="study-upcoming-card" key={`${enrollment._id}-${lesson._id}`}>
                      <CheckCircle2 size={26} strokeWidth={1.8} />
                      <span>
                        <b>{lesson.title}</b>
                        <small>{enrollment.course?.title}</small>
                      </span>
                      <button
                        type="button"
                        className="study-complete-lesson"
                        onClick={() => complete(enrollment, lesson._id)}
                      >
                        Complete
                      </button>
                    </article>
                  ))}
                  {!loading && !upcomingLessons.length && (
                    <div className="study-upcoming-empty">
                      {enrollments.length ? 'All your lessons are complete.' : 'Enroll in a course to see your next lesson.'}
                    </div>
                  )}
                </div>
              </section>
            </div>

            <aside className="study-daily" id="daily-progress">
              <h2>Daily progress</h2>
              {categories.length ? categories.slice(0, 3).map((category, index) => {
                const Icon = getCourseIcon(category);
                const enrollment = enrollments.find(
                  item => item.course?.category === category
                );

                return (
                  <Link
                    to="/dashboard"
                    className={index === 0 ? 'study-category active' : 'study-category'}
                    key={category}
                    title={`${enrollment?.progress || 0}% course progress`}
                  >
                    <Icon size={15} strokeWidth={1.8} />
                    <span>{category}</span>
                  </Link>
                );
              }) : (
                <p className="study-progress-hint">
                  Your enrolled course progress will show here.
                </p>
              )}
            </aside>
          </section>
        </div>
      </div>
    </main>
  );
}
