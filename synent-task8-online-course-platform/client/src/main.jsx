import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import Dashboard from './pages/Dashboard';
import DashboardSection from './pages/DashboardSection';
import Admin from './pages/Admin';
import AdminTeachers from './pages/AdminTeachers';
import TeacherWorkspace from './pages/TeacherWorkspace';
import PaymentResult from './pages/PaymentResult';
import { AuthPage, ForgotPassword, ResetPassword, VerifyEmail } from './pages/Auth';
import './styles.css';
import './course-access.css';
import './dashboard-theme.css';

function App() {
  return <AuthProvider><BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><Routes><Route element={<Layout/>}>
    <Route index element={<Home/>}/><Route path="courses" element={<Courses/>}/><Route path="courses/:id" element={<CourseDetail/>}/>
    <Route path="login" element={<AuthPage mode="login"/>}/><Route path="register" element={<AuthPage mode="register"/>}/>
    <Route path="payment/result" element={<PaymentResult/>}/>
    <Route path="forgot-password" element={<ForgotPassword/>}/><Route path="reset-password" element={<ResetPassword/>}/><Route path="verify-email" element={<VerifyEmail/>}/>
    <Route path="dashboard/projects" element={<DashboardSection section="projects"/>}/>
    <Route element={<ProtectedRoute/>}>
      <Route path="dashboard" element={<Dashboard/>}/>
      <Route path="dashboard/lessons" element={<DashboardSection section="lessons"/>}/>
      <Route path="dashboard/lessons/:courseId" element={<DashboardSection section="lessons"/>}/>
      <Route path="dashboard/assessments" element={<DashboardSection section="assessments"/>}/>
      <Route path="dashboard/challenges" element={<DashboardSection section="challenges"/>}/>
      <Route path="dashboard/certification" element={<DashboardSection section="certification"/>}/>
      <Route path="dashboard/downloads" element={<DashboardSection section="downloads"/>}/>
    </Route>
    <Route element={<ProtectedRoute teacher/>}><Route path="teacher" element={<TeacherWorkspace/>}/></Route>
    <Route element={<ProtectedRoute admin/>}>
      <Route path="admin" element={<Admin/>}/>
      <Route path="admin/teachers" element={<AdminTeachers/>}/>
    </Route>
    <Route path="*" element={<main className="page-center"><h1>Page not found</h1><a href="/">Return home</a></main>}/>
  </Route></Routes></BrowserRouter></AuthProvider>;
}

const app = <App/>;
const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {googleClientId
      ? <GoogleOAuthProvider clientId={googleClientId}>{app}</GoogleOAuthProvider>
      : app}
  </React.StrictMode>
);
