import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const emptyTeacher = { name: '', email: '', password: '' };

export default function AdminTeachers() {
  const [teachers, setTeachers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState(emptyTeacher);
  const [savingTeacher, setSavingTeacher] = useState(false);
  const [savingCourse, setSavingCourse] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    try {
      const [teacherData, courseData] = await Promise.all([
        api('/admin/teachers'),
        api('/admin/courses')
      ]);
      setTeachers(teacherData.teachers);
      setCourses(courseData.courses);
    } catch (loadError) {
      setError(loadError.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createTeacher = async event => {
    event.preventDefault();
    setError('');
    setMessage('');
    setSavingTeacher(true);
    try {
      await api('/admin/teachers', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      setForm(emptyTeacher);
      setMessage('Teacher account created. They can sign in with these credentials.');
      await load();
    } catch (createError) {
      setError(createError.message);
    } finally {
      setSavingTeacher(false);
    }
  };

  const assignTeacher = async (course, teacherId) => {
    setError('');
    setMessage('');
    setSavingCourse(course._id);
    try {
      await api(`/admin/courses/${course._id}/teacher`, {
        method: 'PATCH',
        body: JSON.stringify({ teacherId })
      });
      setMessage(`Teacher assignment updated for ${course.title}.`);
      await load();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSavingCourse('');
    }
  };

  return (
    <main className="page-shell container">
      <div className="page-heading">
        <div className="eyebrow dark">PLATFORM MANAGEMENT</div>
        <h1>Course <em>teachers.</em></h1>
        <p>Create teacher accounts and assign teachers to the courses they manage.</p>
        <Link className="simple-link" to="/admin">Back to admin</Link>
      </div>

      {error && <div className="notice error" role="alert">{error}</div>}
      {message && <div className="notice success" role="status">{message}</div>}

      <section className="admin-panel">
        <div className="section-heading">
          <div>
            <h2>Create a teacher account</h2>
            <p>Teacher accounts are created by an administrator.</p>
          </div>
        </div>
        <form className="admin-form" onSubmit={createTeacher}>
          <label>
            Name
            <input
              required
              value={form.name}
              onChange={event => setForm({ ...form, name: event.target.value })}
            />
          </label>
          <label>
            Email
            <input
              type="email"
              required
              value={form.email}
              onChange={event => setForm({ ...form, email: event.target.value })}
            />
          </label>
          <label>
            Temporary password
            <input
              type="password"
              minLength="8"
              required
              value={form.password}
              onChange={event => setForm({ ...form, password: event.target.value })}
            />
          </label>
          <div className="form-actions">
            <button className="btn btn-dark" disabled={savingTeacher}>
              {savingTeacher ? 'Creating…' : 'Create teacher'}
            </button>
          </div>
        </form>
      </section>

      <section className="admin-panel">
        <div className="section-heading">
          <div>
            <h2>Course assignments</h2>
            <p>Only the assigned teacher can manage course assessments and view its challenges.</p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Course</th><th>Assigned teacher</th><th>Save</th></tr>
            </thead>
            <tbody>
              {courses.map(course => (
                <tr key={course._id}>
                  <td>{course.title}</td>
                  <td>
                    <select
                      aria-label={`Teacher for ${course.title}`}
                      value={course.teacher?._id || ''}
                      disabled={savingCourse === course._id}
                      onChange={event => assignTeacher(course, event.target.value)}
                    >
                      <option value="">Not assigned</option>
                      {teachers.map(teacher => (
                        <option key={teacher._id} value={teacher._id}>{teacher.name}</option>
                      ))}
                    </select>
                  </td>
                  <td>{savingCourse === course._id ? 'Saving…' : 'Auto-saved'}</td>
                </tr>
              ))}
              {!courses.length && (
                <tr><td colSpan="3">No courses are available.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
