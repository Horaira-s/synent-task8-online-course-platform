import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, downloadFile } from '../api';
import DashboardSidebar from '../components/DashboardSidebar';
import LessonMaterial from '../components/LessonMaterial';
import { useAuth } from '../context/AuthContext';

const sectionContent = {
  lessons: {
    label: 'Lessons',
    title: 'Your lessons',
    description: 'Choose one enrolled course to open its materials and track progress.'
  },
  assessments: {
    label: 'Assessments',
    title: 'Course assessments',
    description: 'Assignments and quizzes shared by your course teachers.'
  },
  challenges: {
    label: 'Challenges',
    title: 'Ask your course teacher',
    description: 'Send a private message or attachment about an enrolled course.'
  },
  certification: {
    label: 'Certification',
    title: 'Your certificates',
    description: 'Certificates become available after you complete every course lesson.'
  },
  projects: {
    label: 'Project',
    title: 'Course projects',
    description: 'Browse projects shared by teachers. Complete the linked course to submit your work.'
  },
  downloads: {
    label: 'Download',
    title: 'Course downloads',
    description: 'Download assignment and quiz files shared for your enrolled courses.'
  }
};

const supportedFiles = '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.md,.csv,.zip,.png,.jpg,.jpeg';

export default function DashboardSection({ section }) {
  const { courseId } = useParams();
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [projects, setProjects] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const page = sectionContent[section];
  const pageTitle = section === 'lessons' && courseId
    ? 'Course materials'
    : page?.title;
  const pageDescription = section === 'lessons' && courseId
    ? 'Study the materials for this course. Other course materials are not shown here.'
    : page?.description;

  const load = async () => {
    setLoading(true);
    setError('');
    if (section === 'lessons') setEnrollments([]);
    try {
      if (section === 'projects') {
        const projectData = await api('/learning/projects');
        setProjects(projectData.projects || []);
        if (user) {
          const [enrollmentData, submissionData] = await Promise.all([
            api('/enrollments/me'),
            api('/learning/my-project-submissions')
          ]);
          setEnrollments(enrollmentData.enrollments || []);
          setSubmissions(submissionData.submissions || []);
        }
      } else if (section === 'lessons') {
        if (courseId) {
          const data = await api(`/enrollments/course/${courseId}`);
          setEnrollments([data.enrollment]);
        } else {
          const data = await api('/enrollments/me');
          setEnrollments(data.enrollments || []);
        }
      } else if (section === 'assessments' || section === 'downloads') {
        const data = await api('/learning/assessments');
        setAssessments(data.assessments || []);
      } else if (section === 'challenges') {
        const [enrollmentData, challengeData] = await Promise.all([
          api('/enrollments/me'),
          api('/learning/challenges')
        ]);
        setEnrollments(enrollmentData.enrollments || []);
        setChallenges(challengeData.challenges || []);
      } else if (section === 'certification') {
        const data = await api('/learning/certificates');
        setCertificates(data.certificates || []);
      }
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [section, user?.id, courseId]);

  const markLessonComplete = async (enrollment, lessonId) => {
    setError('');
    try {
      await api(`/enrollments/${enrollment._id}/lessons/${lessonId}/complete`, {
        method: 'POST'
      });
      await load();
      setMessage('Lesson marked complete.');
    } catch (completeError) {
      setError(completeError.message);
    }
  };

  const sendChallenge = async event => {
    event.preventDefault();
    const form = event.currentTarget;
    setError('');
    setMessage('');
    try {
      await api('/learning/challenges', {
        method: 'POST',
        body: new FormData(form)
      });
      form.reset();
      setMessage('Your private message was sent to the course teacher.');
      await load();
    } catch (submitError) {
      setError(submitError.message);
    }
  };

  const submitProject = async (event, projectId) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      await api(`/learning/projects/${projectId}/submissions`, {
        method: 'POST',
        body: new FormData(event.currentTarget)
      });
      setMessage('Project submitted successfully.');
      await load();
    } catch (submitError) {
      setError(submitError.message);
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

  if (!page) return null;

  const displayedAssessments = section === 'downloads'
    ? assessments.filter(assessment => assessment.attachment)
    : assessments;

  return (
    <main className="study-home">
      <DashboardSidebar
        active={page.label}
        isTeacher={user?.role === 'teacher'}
      />
      <div className="study-main">
        <div className="study-content feature-content">
          <div className="feature-heading">
            <span className="eyebrow dark">LEARNING WORKSPACE</span>
            <h1>{pageTitle}</h1>
            <p>{pageDescription}</p>
          </div>

          {error && <div className="notice error" role="alert">{error}</div>}
          {message && <div className="notice success" role="status">{message}</div>}
          {loading && <div className="study-course-empty">Loading…</div>}

          {!loading && section === 'lessons' && (
            courseId ? (
              enrollments.length ? enrollments.map(enrollment => (
                <section className="feature-panel" key={enrollment._id}>
                  <h2>{enrollment.course?.title}</h2>
                  {(enrollment.course?.modules || []).map(module => (
                    <div className="feature-module" key={module._id}>
                      <h3>{module.title}</h3>
                      {(module.lessons || []).map(lesson => {
                        const complete = (enrollment.completedLessons || [])
                          .some(id => id === lesson._id);
                        return (
                          <div className="enrolled-lesson" key={lesson._id}>
                            <div className="feature-row">
                              <span>{lesson.title}</span>
                              <button
                                className="btn btn-outline"
                                type="button"
                                disabled={complete}
                                onClick={() => markLessonComplete(enrollment, lesson._id)}
                              >
                                {complete ? 'Completed' : 'Mark complete'}
                              </button>
                            </div>
                            <LessonMaterial lesson={lesson} />
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </section>
              )) : (
                <div className="study-course-empty">
                  This course is not enrolled for your account.
                  <Link to="/courses"> Browse courses</Link>
                </div>
              )
            ) : enrollments.length ? (
              <div className="feature-list">
                {enrollments.map(enrollment => {
                  const course = enrollment.course;
                  if (!course) return null;
                  return (
                    <article className="feature-card" key={enrollment._id}>
                      <div className="feature-card-heading">
                        <div>
                          <h2>{course.title}</h2>
                          <small>
                            {course.modules?.length || 0} modules · {enrollment.totalLessons || 0} lessons
                          </small>
                        </div>
                        <Link
                          className="btn btn-dark"
                          to={`/dashboard/lessons/${course._id}`}
                        >
                          Open materials
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="study-course-empty">
                You are not enrolled in a course yet. <Link to="/courses">Browse courses</Link>
              </div>
            )
          )}

          {!loading && (section === 'assessments' || section === 'downloads') && (
            displayedAssessments.length ? (
              <div className="feature-list">
                {displayedAssessments.map(assessment => (
                  <article className="feature-card" key={assessment._id}>
                    <div className="feature-card-heading">
                      <div>
                        <span className="feature-tag">{assessment.type}</span>
                        <h2>{assessment.title}</h2>
                        <small>{assessment.course?.title}</small>
                      </div>
                      {assessment.dueDate && (
                        <small>Due {new Date(assessment.dueDate).toLocaleDateString()}</small>
                      )}
                    </div>
                    {assessment.description && <p>{assessment.description}</p>}
                    {assessment.attachment && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => download(
                          `/learning/assessments/${assessment._id}/file`,
                          assessment.attachment.originalName
                        )}
                      >
                        Download {assessment.attachment.originalName}
                      </button>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <div className="study-course-empty">
                {section === 'downloads'
                  ? 'There are no assignment or quiz files available for your courses.'
                  : 'Your teachers have not added any assessments yet.'}
              </div>
            )
          )}

          {!loading && section === 'challenges' && (
            <>
              {enrollments.length ? (
                <form className="feature-panel feature-form" onSubmit={sendChallenge}>
                  <h2>Message your course teacher</h2>
                  <label>
                    Course
                    <select name="courseId" required defaultValue="">
                      <option value="" disabled>Choose an enrolled course</option>
                      {enrollments.map(enrollment => (
                        <option key={enrollment.course?._id} value={enrollment.course?._id}>
                          {enrollment.course?.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Message
                    <textarea name="message" rows="4" maxLength="4000" />
                  </label>
                  <label>
                    Attachment (optional, up to 10 MB)
                    <input type="file" name="file" accept={supportedFiles} />
                  </label>
                  <button className="btn btn-dark">Send privately</button>
                </form>
              ) : (
                <div className="study-course-empty">
                  Enroll in a course to contact its teacher. <Link to="/courses">Browse courses</Link>
                </div>
              )}
              <div className="feature-list">
                {challenges.map(challenge => (
                  <article className="feature-card" key={challenge._id}>
                    <div className="feature-card-heading">
                      <h2>{challenge.course?.title}</h2>
                      <span className="feature-tag">{challenge.status}</span>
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
                        Download your attachment
                      </button>
                    )}
                    <small>{new Date(challenge.createdAt).toLocaleString()}</small>
                  </article>
                ))}
              </div>
            </>
          )}

          {!loading && section === 'certification' && (
            certificates.length ? (
              <div className="feature-list">
                {certificates.map(certificate => (
                  <article className="feature-card" key={certificate._id}>
                    <h2>{certificate.course?.title}</h2>
                    <p>Issued {new Date(certificate.issuedAt).toLocaleDateString()}</p>
                    <small>Certificate {certificate.certificateNumber}</small>
                    <button
                      className="btn btn-dark"
                      type="button"
                      onClick={() => download(
                        `/learning/certificates/${certificate._id}/download`,
                        `certificate-${certificate.certificateNumber}.pdf`
                      )}
                    >
                      Download certificate
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="study-course-empty">
                No certificates yet. Complete every lesson in an enrolled course to earn one.
              </div>
            )
          )}

          {!loading && section === 'projects' && (
            projects.length ? (
              <div className="feature-list">
                {projects.map(project => {
                  const enrollment = enrollments.find(item =>
                    item.course?._id === project.course?._id
                  );
                  const submission = submissions.find(item =>
                    item.project?._id === project._id
                  );
                  const canSubmit = user && enrollment?.progress === 100 && !submission;

                  return (
                    <article className="feature-card" key={project._id}>
                      <div className="feature-card-heading">
                        <div>
                          <span className="feature-tag">{project.course?.title}</span>
                          <h2>{project.title}</h2>
                        </div>
                        <small>By {project.teacher?.name || 'Course teacher'}</small>
                      </div>
                      <p>{project.description}</p>
                      {project.instructions && <p>{project.instructions}</p>}
                      {submission ? (
                        <div className="feature-submission">
                          <b>Your submission is recorded</b>
                          {submission.link && (
                            <a href={submission.link} target="_blank" rel="noreferrer">
                              Open submitted link
                            </a>
                          )}
                          {submission.attachment && <span>{submission.attachment.originalName}</span>}
                          {submission.description && <p>{submission.description}</p>}
                        </div>
                      ) : canSubmit ? (
                        <form
                          className="feature-form"
                          onSubmit={event => submitProject(event, project._id)}
                        >
                          <label>
                            Project file (optional, up to 10 MB)
                            <input type="file" name="file" accept={supportedFiles} />
                          </label>
                          <label>
                            Project link (optional)
                            <input type="url" name="link" placeholder="https://" />
                          </label>
                          <label>
                            Description (optional)
                            <textarea name="description" rows="3" maxLength="4000" />
                          </label>
                          <button className="btn btn-dark">Submit project</button>
                        </form>
                      ) : user ? (
                        <p className="feature-hint">
                          {enrollment
                            ? 'Complete all course lessons to unlock project submission.'
                            : 'Enroll in this project course and complete it to submit your work.'}
                        </p>
                      ) : (
                        <p className="feature-hint">
                          <Link to="/login">Sign in</Link> to submit a project after completing its course.
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="study-course-empty">No projects have been published yet.</div>
            )
          )}
        </div>
      </div>
    </main>
  );
}
