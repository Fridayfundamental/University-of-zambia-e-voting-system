import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';

import LoginPage from './pages/LoginPage';
import AdminLayout from './pages/admin/AdminLayout';
import StudentDashboard from './pages/student/StudentDashboard';
import VotePage from './pages/student/VotePage';
import ProtectedRoute from './components/common/ProtectedRoute';
import VoiceAssistant from './components/accessibility/VoiceAssistant';

const AppRouter: React.FC = () => {
  const { user } = useAuth();
  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        
        <Route 
          path="/admin/*" 
          element={
            <ProtectedRoute role="admin">
              <AdminLayout />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/student" 
          element={
            <ProtectedRoute role="student">
              <StudentDashboard />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/student/vote/:electionId" 
          element={
            <ProtectedRoute role="student">
              <VotePage />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="*" 
          element={
            user 
              ? (user.role === 'admin' ? <Navigate to="/admin" /> : <Navigate to="/student" />)
              : <Navigate to="/login" />
          } 
        />
      </Routes>
      <VoiceAssistant />
    </HashRouter>
  );
};

export default AppRouter;
