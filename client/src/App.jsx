import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Subjects from './pages/Subjects';
import Notes from './pages/Notes';
import Summaries from './pages/Summaries';
import ImportantTopics from './pages/ImportantTopics';
import QuestionGenerator from './pages/QuestionGenerator';
import QuizGenerator from './pages/QuizGenerator';
import Flashcards from './pages/Flashcards';
import AIChatbot from './pages/AIChatbot';
import StudyHistory from './pages/StudyHistory';
import Profile from './pages/Profile';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Workspace Layout Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="subjects" element={<Subjects />} />
            <Route path="notes" element={<Notes />} />
            <Route path="summaries" element={<Summaries />} />
            <Route path="topics" element={<ImportantTopics />} />
            <Route path="questions" element={<QuestionGenerator />} />
            <Route path="quizzes" element={<QuizGenerator />} />
            <Route path="flashcards" element={<Flashcards />} />
            <Route path="chat" element={<AIChatbot />} />
            <Route path="history" element={<StudyHistory />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* Fallback redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
