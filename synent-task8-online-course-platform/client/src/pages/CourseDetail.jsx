import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BookOpen, CheckCircle2, Clock3, GraduationCap, PlayCircle } from 'lucide-react';
import { api, imageFallback, money } from '../api';
import { useAuth } from '../context/AuthContext';

function isBangladeshMobile(phone) {
  const normalized = phone.replace(/[\s()-]/g, '');
  return /^(?:\+?88)?01[3-9]\d{8}$/.test(normalized);
}

export default function CourseDetail() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [phone, setPhone] = useState('');
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrollmentChecked, setEnrollmentChecked] = useState(false);
  const [enrollmentError, setEnrollmentError] = useState('');
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id || user?._id;
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    setCourse(null);
    setError('');
    setPhone('');
    api(`/courses/${id}`)
      .then(data => {
        if (active) setCourse(data.course);
      })
      .catch(requestError => {
        if (active) setError(requestError.message);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    let active = true;
    setEnrollmentChecked(false);
    setEnrollmentError('');
    setIsEnrolled(false);

    if (authLoading || !course) {
      return () => {
        active = false;
      };
    }

    if (!user) {
      setEnrollmentChecked(true);
      return () => {
        active = false;
      };
    }

    api('/enrollments/me')
      .then(data => {
        if (active) {
          setIsEnrolled((data.enrollments || []).some(
            enrollment => enrollment.course?._id === course._id
          ));
        }
      })
      .catch(requestError => {
        if (active) setEnrollmentError(requestError.message);
      })
      .finally(() => {
        if (active) setEnrollmentChecked(true);
      });

    return () => {
      active = false;
    };
  }, [authLoading, course, id, user, userId]);

  const enroll = async () => {
    if (!user) return navigate('/login');
    setBusy(true);
    setError('');
    try {
      const data = await api('/payments/create-order', {
        method: 'POST',
        body: JSON.stringify({ courseId: course._id, phone })
      });
      if (data.free) return navigate('/dashboard');
      window.location.assign(data.redirectUrl);
    } catch (requestError) {
      setError(requestError.message);
      setBusy(false);
    }
  };

  if (error && !course) return <div className="page-center">{error}</div>;
  if (!course) return <div className="page-center">Loading course…</div>;
  const lessons = course.modules.reduce(
    (total, module) => total + module.lessons.length,
    0
  );

  return (
    <main className="container detail-page">
      <div className="detail-main">
        <div className="eyebrow dark">{course.category} / {course.level}</div>
        <h1>{course.title}</h1>
        <p className="detail-subtitle">{course.subtitle}</p>
        <div className="detail-meta">
          <span><GraduationCap /> {course.instructor}</span>
          <span><BookOpen /> {course.modules.length} modules</span>
          <span><PlayCircle /> {lessons} lessons</span>
          <span><Clock3 /> Self-paced</span>
        </div>
        <img
          className="detail-image"
          src={course.thumbnail || imageFallback}
          onError={event => {
            event.currentTarget.src = imageFallback;
          }}
          alt={course.title}
        />
        <section className="detail-description">
          <h2>About this course</h2>
          <p>{course.description}</p>
        </section>
        <section className="curriculum">
          <h2>Course curriculum</h2>
          {course.modules.map((module, index) => (
            <div className="module" key={module._id}>
              <div className="module-title">
                <b>Module {index + 1}: {module.title}</b>
                <small>{module.lessons.length} lessons</small>
              </div>
              {module.lessons.map(lesson => (
                <div className="lesson-row" key={lesson._id}>
                  <PlayCircle size={16} />
                  <span>{lesson.title}</span>
                  <small>{lesson.duration}</small>
                </div>
              ))}
            </div>
          ))}
          <p className="lesson-access-note">
            {isEnrolled
              ? 'You are enrolled. Open your learning dashboard to access the lesson materials.'
              : `Enroll ${course.price === 0 ? 'for free' : 'and complete payment'} to unlock lesson materials in your learning dashboard.`}
          </p>
        </section>
      </div>

      {enrollmentChecked && !enrollmentError && isEnrolled ? (
        <aside className="course-enrolled-card" aria-live="polite">
          <CheckCircle2 size={26} />
          <h2>You’re enrolled</h2>
          <p>Your course materials are ready in your learning dashboard.</p>
          <Link className="btn btn-dark full" to={`/dashboard/lessons/${course._id}`}>
            Go to course materials
          </Link>
        </aside>
      ) : enrollmentChecked && enrollmentError ? (
        <div className="notice error" role="alert">
          Could not check your enrollment: {enrollmentError}. Refresh the page to try again.
        </div>
      ) : !enrollmentChecked ? (
        <aside className="course-enrollment-check" aria-live="polite">
          Checking your enrollment…
        </aside>
      ) : (
        <aside className="enroll-card">
          <img
            src={course.thumbnail || imageFallback}
            onError={event => {
              event.currentTarget.src = imageFallback;
            }}
            alt=""
          />
          <div className="enroll-card-content">
            <div className="price">{money(course.price)}</div>
            <p>Full course access · Learn at your own pace</p>
            {course.price > 0 && (
              <label className="checkout-phone">
                Bangladesh mobile number
                <input
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  required
                  placeholder="01XXXXXXXXX"
                  value={phone}
                  onChange={event => setPhone(event.target.value)}
                />
                <small>Enter a valid Bangladesh number to continue.</small>
              </label>
            )}
            <button
              className="btn btn-dark full"
              onClick={enroll}
              disabled={busy || (course.price > 0 && !isBangladeshMobile(phone))}
            >
              {busy ? 'Processing…' : course.price === 0 ? 'Enroll for free' : 'Enroll now'}
            </button>
            {course.price > 0 && (
              <p>
                Secure SSLCOMMERZ checkout offers the mobile banking, card and
                bank payment methods enabled for this merchant, including
                bKash, Nagad and Rocket when available.
              </p>
            )}
            {error && <div className="notice error">{error}</div>}
            <div className="included">
              <b>What’s included</b>
              <span><CheckCircle2 /> Lifetime course access</span>
              <span><CheckCircle2 /> Module-based lessons</span>
              <span><CheckCircle2 /> Progress tracking</span>
              <span><CheckCircle2 /> Learn on your schedule</span>
            </div>
          </div>
        </aside>
      )}
    </main>
  );
}
