import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, downloadFile } from '../api';
import DashboardSidebar from '../components/DashboardSidebar';
import { useAuth } from '../context/AuthContext';

const initialAssessment = {
  courseId: '',
  title: '',
  type: 'assignment',
  description: '',
  dueDate: ''
};

const initialProject = {
  courseId: '',
  title: '',
  description: '',
  instructions: ''
};

const acceptedFiles = '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.md,.csv,.zip,.png,.jpg,.jpeg';

export default function TeacherWorkspace() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [projects, setProjects] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [assessmentForm, setAssessmentForm] = useState(initialAssessment);
  const [projectForm, setProjectForm] = useState(initialProject);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [courseData, assessmentData, challengeData, projectData, submissionData] =
        await Promise.all([
          api('/teacher/courses'),
          api('/teacher/assessments'),
          api('/teacher/challenges'),
          api('/teacher/projects'),
          api('/teacher/submissions')
        ]);
      setCourses(courseData.courses || []);
      setAssessments(assessmentData.assessments || []);
      setChallenges(challengeData.challenges || []);
      setProjects(projectData.projects || []);
      setSubmissions(submissionData.submissions || []);
      const firstCourseId = courseData.courses?.[0]?._id || '';
      setAssessmentForm(current => ({
        ...current,
        courseId: current.courseId || firstCourseId
      }));
      setProjectForm(current => ({
        ...current,
        courseId: current.courseId || firstCourseId
      }));
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createAssessment = async event => {
    event.preventDefault();
    const form = event.currentTarget;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      await api('/teacher/assessments', {
        method: 'POST',
        body: new FormData(form)
      });
      setAssessmentForm(current => ({
        ...initialAssessment,
        courseId: current.courseId
      }));
      form.reset();
      setMessage('Assessment added for enrolled students.');
      await load();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  const createProject = async event => {
    event.preventDefault();
    const form = event.currentTarget;
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const data = new FormData(form);
      await api('/teacher/projects', {
        method: 'POST',
        body: JSON.stringify(Object.fromEntries(data.entries()))
      });
      setProjectForm(current => ({
        ...initialProject,
        courseId: current.courseId
      }));
      form.reset();
      setMessage('Project published and visible in the student project library.');
      await load();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  const updateChallenge = async challenge => {
    setError('');
    try {
      await api(`/teacher/challenges/${challenge._id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: challenge.status === 'open' ? 'resolved' : 'open'
        })
      });
      await load();
    } catch (updateError) {
      setError(updateError.message);
    }
  };

  const download = async (path, filename) => {
    setError('');
    try {
      await downloadFile(path, filename);
    } catch (downloadError) {
      setError(downloadError.message);
    }
  };

  return (
    <main className="study-home">
      <DashboardSidebar isTeacher active="Teacher workspace" />
      <div className="study-main">
        <div className="study-content feature-content">
          <div className="feature-heading">
            <span className="eyebrow dark">TEACHER WORKSPACE</span>
            <h1>Welcome, {user?.name || 'Teacher'}</h1>
            <p>Manage course assessments, support students, publish projects, and review submissions.</p>
            <Link to="/dashboard" className="simple-link">Student dashboard</Link>
          </div>
          {error && <div className="notice error" role="alert">{error}</div>}
          {message && <div className="notice success" role="status">{message}</div>}
          {loading && <div className="study-course-empty">Loading teacher workspace…</div>}

          {!loading && !courses.length && (
            <div className="study-course-empty">
              No courses are assigned to your account yet. Ask an administrator to assign a course.
            </div>
          )}

          {!!courses.length && (
            <>
              <section className="feature-panel">
                <h2>Add an assignment or quiz</h2>
                <form className="feature-form" onSubmit={createAssessment}>
                  <label>
                    Course
                    <select
                      name="courseId"
                      required
                      value={assessmentForm.courseId}
                      onChange={event => setAssessmentForm({
                        ...assessmentForm,
                        courseId: event.target.value
                      })}
                    >
                      {courses.map(course => (
                        <option key={course._id} value={course._id}>{course.title}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Type
                    <select
                      name="type"
                      value={assessmentForm.type}
                      onChange={event => setAssessmentForm({
                        ...assessmentForm,
                        type: event.target.value
                      })}
                    >
                      <option value="assignment">Assignment</option>
                      <option value="quiz">Quiz</option>
                    </select>
                  </label>
                  <label>
                    Title
                    <input
                      name="title"
                      required
                      maxLength="140"
                      value={assessmentForm.title}
                      onChange={event => setAssessmentForm({
                        ...assessmentForm,
                        title: event.target.value
                      })}
                    />
                  </label>
                  <label>
                    Due date (optional)
                    <input
                      name="dueDate"
                      type="date"
                      value={assessmentForm.dueDate}
                      onChange={event => setAssessmentForm({
                        ...assessmentForm,
                        dueDate: event.target.value
                      })}
                    />
                  </label>
                  <label className="feature-wide">
                    Instructions
                    <textarea
                      name="description"
                      rows="3"
                      value={assessmentForm.description}
                      onChange={event => setAssessmentForm({
                        ...assessmentForm,
                        description: event.target.value
                      })}
                    />
                  </label>
                  <label className="feature-wide">
                    Downloadable file (optional, up to 10 MB)
                    <input name="file" type="file" accept={acceptedFiles} />
                  </label>
                  <button className="btn btn-dark" disabled={saving}>
                    {saving ? 'Saving…' : 'Publish assessment'}
                  </button>
                </form>
              </section>

              <section className="feature-panel">
                <h2>Publish a project</h2>
                <p>Projects are visible to all students. Submissions unlock when a student completes the linked course.</p>
                <form className="feature-form" onSubmit={createProject}>
                  <label>
                    Course
                    <select
                      name="courseId"
                      required
                      value={projectForm.courseId}
                      onChange={event => setProjectForm({
                        ...projectForm,
                        courseId: event.target.value
                      })}
                    >
                      {courses.map(course => (
                        <option key={course._id} value={course._id}>{course.title}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Project title
                    <input
                      name="title"
                      required
                      maxLength="140"
                      value={projectForm.title}
                      onChange={event => setProjectForm({
                        ...projectForm,
                        title: event.target.value
                      })}
                    />
                  </label>
                  <label className="feature-wide">
                    Description
                    <textarea
                      name="description"
                      required
                      rows="3"
                      value={projectForm.description}
                      onChange={event => setProjectForm({
                        ...projectForm,
                        description: event.target.value
                      })}
                    />
                  </label>
                  <label className="feature-wide">
                    Instructions (optional)
                    <textarea
                      name="instructions"
                      rows="3"
                      value={projectForm.instructions}
                      onChange={event => setProjectForm({
                        ...projectForm,
                        instructions: event.target.value
                      })}
                    />
                  </label>
                  <button className="btn btn-dark" disabled={saving}>
                    {saving ? 'Saving…' : 'Publish project'}
                  </button>
                </form>
              </section>
            </>
          )}

          {!loading && (
            <>
              <section className="feature-panel">
                <h2>Assessments</h2>
                {assessments.map(assessment => (
                  <div className="feature-row" key={assessment._id}>
                    <span>{assessment.course?.title} — {assessment.title} ({assessment.type})</span>
                    {assessment.attachment && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => download(
                          `/learning/assessments/${assessment._id}/file`,
                          assessment.attachment.originalName
                        )}
                      >
                        Download file
                      </button>
                    )}
                  </div>
                ))}
                {!assessments.length && <p>No assessments published yet.</p>}
              </section>

              <section className="feature-panel">
                <h2>Student challenges</h2>
                {challenges.map(challenge => (
                  <article className="feature-card" key={challenge._id}>
                    <div className="feature-card-heading">
                      <div>
                        <h3>{challenge.student?.name} — {challenge.course?.title}</h3>
                        <small>{challenge.student?.email}</small>
                      </div>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => updateChallenge(challenge)}
                      >
                        Mark {challenge.status === 'open' ? 'resolved' : 'open'}
                      </button>
                    </div>
                    <p>{challenge.message || 'File attached without a message.'}</p>
                    {challenge.attachment && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => download(
                          `/learning/challenges/${challenge._id}/file`,
                          challenge.attachment.originalName
                        )}
                      >
                        Download student file
                      </button>
                    )}
                    <small>{new Date(challenge.createdAt).toLocaleString()}</small>
                  </article>
                ))}
                {!challenges.length && <p>No student challenges yet.</p>}
              </section>

              <section className="feature-panel">
                <h2>Project submissions</h2>
                {submissions.map(submission => (
                  <article className="feature-card" key={submission._id}>
                    <h3>{submission.project?.title} — {submission.student?.name}</h3>
                    <small>{submission.project?.course?.title} · {new Date(submission.submittedAt).toLocaleString()}</small>
                    {submission.description && <p>{submission.description}</p>}
                    {submission.link && (
                      <p><a href={submission.link} target="_blank" rel="noreferrer">Open project link</a></p>
                    )}
                    {submission.attachment && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => download(
                          `/learning/submissions/${submission._id}/file`,
                          submission.attachment.originalName
                        )}
                      >
                        Download submitted file
                      </button>
                    )}
                  </article>
                ))}
                {!submissions.length && <p>No project submissions yet.</p>}
              </section>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
