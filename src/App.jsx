import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import AdminPage from './pages/Admin';
import TasksPage from './pages/Tasks';
import ProjectsPage from './pages/Projects';
import ChatPage from './pages/Chat';
import LoginPage from './pages/Login';
import TodosPage from './pages/Todos';
import FilesPage from './pages/Files';
import { useAppStore } from './store/useAppStore';

// Placeholder Pages
const Placeholder = ({ title }) => (
  <div className="p-12 flex items-center justify-center h-full">
    <div className="text-center">
      <h2 className="text-3xl font-bold font-headline text-slate-800">{title}</h2>
      <p className="mt-4 text-slate-500 font-body">This module is under construction.</p>
    </div>
  </div>
);

function App() {
  const { fetchAll, setupRealtime, isLoading, currentUser, isDarkMode } = useAppStore();

  useEffect(() => {
    fetchAll();
    setupRealtime();
  }, [fetchAll, setupRealtime]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen w-screen bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginPage />;
  }

  return (
    <Router>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Navigate to="/admin" replace />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/notes" element={<TodosPage />} />
          <Route path="/email" element={<Placeholder title="Email Inbox" />} />
          <Route path="/files" element={<FilesPage />} />
        </Routes>
      </MainLayout>
    </Router>
  );
}

export default App;
