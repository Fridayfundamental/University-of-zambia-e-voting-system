
import React from 'react';
// Fix: Use namespace import for react-router-dom to handle potential module resolution issues.
import * as ReactRouterDOM from 'react-router-dom';
import { useAuth } from './hooks/useAuth';

import LoginPage from './pages/LoginPage';
import AdminLayout from './pages/admin/AdminLayout';
import StudentDashboard from './pages/student/StudentDashboard';
import VotePage from './pages/student/VotePage';
import ProtectedRoute from './components/common/ProtectedRoute';
import VoiceAssistant from './components/accessibility/VoiceAssistant';

// This component handles the redirection for students after login.
const StudentRedirect: React.FC = () => {
    const { user } = useAuth();
    if (user?.role === 'student' && user.electionId) {
        return <ReactRouterDOM.Navigate to={`/student/vote/${user.electionId}`} replace />;
    }
    // Fallback to a generic student page if something goes wrong or for future use
    return <StudentDashboard />;
};

const AppRouter: React.FC = () => {
  const { user } = useAuth();
  return (
    <ReactRouterDOM.HashRouter>
      <ReactRouterDOM.Routes>
        <ReactRouterDOM.Route path="/login" element={<LoginPage />} />
        
        <ReactRouterDOM.Route 
          path="/admin/*" 
          element={
            <ProtectedRoute role="admin">
              <AdminLayout />
            </ProtectedRoute>
          } 
        />
        
        <ReactRouterDOM.Route 
          path="/student" 
          element={
            <ProtectedRoute role="student">
              <StudentRedirect />
            </ProtectedRoute>
          } 
        />

        <ReactRouterDOM.Route 
          path="/student/vote/:electionId" 
          element={
            <ProtectedRoute role="student">
              <VotePage />
            </ProtectedRoute>
          } 
        />

        <ReactRouterDOM.Route 
          path="*" 
          element={
            user 
              ? (user.role === 'admin' ? <ReactRouterDOM.Navigate to="/admin" /> : <ReactRouterDOM.Navigate to="/student" />)
              : <ReactRouterDOM.Navigate to="/login" />
          } 
        />
      </ReactRouterDOM.Routes>
      <VoiceAssistant />
    </ReactRouterDOM.HashRouter>
  );
};

export default AppRouter;
