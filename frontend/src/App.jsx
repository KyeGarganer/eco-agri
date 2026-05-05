// src/App.jsx
// Root component. Sets up React Router, AuthProvider, and toast notifications.
// All routes are defined here for a clear picture of the app structure.

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, AdminRoute } from './routes/ProtectedRoute';

// Pages
import LoginPage from './pages/LoginPage';
import UserDashboard from './pages/user/UserDashboard';
import LessonsPage from './pages/user/LessonsPage';
import LessonDetailPage from './pages/user/LessonDetailPage';
import MyScoresPage from './pages/user/MyScoresPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminLessons from './pages/admin/AdminLessons';
import AdminQuizzes from './pages/admin/AdminQuizzes';
import AdminScores from './pages/admin/AdminScores';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* Toast notifications (top-right) */}
        <Toaster position="top-right" toastOptions={{ duration: 3500, style: { fontFamily: 'Nunito, sans-serif', fontWeight: 600 } }} />

        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />

          {/* User routes */}
          <Route path="/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
          <Route path="/lessons" element={<ProtectedRoute><LessonsPage /></ProtectedRoute>} />
          <Route path="/lessons/:id" element={<ProtectedRoute><LessonDetailPage /></ProtectedRoute>} />
          <Route path="/my-scores" element={<ProtectedRoute><MyScoresPage /></ProtectedRoute>} />

          {/* Admin routes */}
          <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/lessons" element={<AdminRoute><AdminLessons /></AdminRoute>} />
          <Route path="/admin/quizzes" element={<AdminRoute><AdminQuizzes /></AdminRoute>} />
          <Route path="/admin/scores" element={<AdminRoute><AdminScores /></AdminRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
