import React from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardList,
  Download,
  Folder,
  GraduationCap,
  LayoutDashboard,
  LockKeyhole,
  Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';

const links = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
  { label: 'Courses', icon: GraduationCap, href: '/courses' },
  { label: 'Lessons', icon: ClipboardList, href: '/dashboard/lessons' },
  { label: 'Assessments', icon: CheckCircle2, href: '/dashboard/assessments' },
  { label: 'Challenges', icon: Sparkles, href: '/dashboard/challenges' },
  { label: 'Certification', icon: Award, href: '/dashboard/certification' },
  { label: 'Project', icon: Folder, href: '/dashboard/projects' },
  { label: 'Download', icon: Download, href: '/dashboard/downloads' }
];

export default function DashboardSidebar({ active, isTeacher = false }) {
  return (
    <aside className="study-sidebar">
      <Link to="/" className="study-brand" aria-label="SkillUp home">
        <span>SkillUp</span>
      </Link>

      <nav className="study-side-nav" aria-label="Learning navigation">
        {links.map(({ label, icon: Icon, href }) => (
          <Link
            key={label}
            className={active === label ? 'study-side-link active' : 'study-side-link'}
            to={href}
            aria-current={active === label ? 'page' : undefined}
            onClick={() => {
              if (href === '/dashboard') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
          >
            <Icon size={17} strokeWidth={1.8} />
            <span>{label}</span>
          </Link>
        ))}
        {isTeacher && (
          <Link
            className="study-side-link"
            to="/teacher"
          >
            <GraduationCap size={17} strokeWidth={1.8} />
            <span>Teacher workspace</span>
          </Link>
        )}
      </nav>

      <div className="premium-card">
        <div className="premium-lock"><LockKeyhole size={46} strokeWidth={1.8} /></div>
        <p>Unlock Premium<br />Resources &amp; Features</p>
        <Link to="/courses" className="premium-button">Explore courses</Link>
      </div>
    </aside>
  );
}
