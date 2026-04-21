import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import AdminPage from './pages/Admin';
import TasksPage from './pages/Tasks';

// Placeholder Pages
const Placeholder = ({ title }) => (
  <div className="p-12 flex items-center justify-center h-full">
    <div className="text-center">
      <h2 className="text-3xl font-bold font-headline text-slate-800 dark:text-slate-200">{title}</h2>
      <p className="mt-4 text-slate-500 font-body">This module is under construction.</p>
    </div>
  </div>
);

function App() {
  return (
    <Router>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Navigate to="/admin" replace />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/projects" element={<Placeholder title="Projects Dashboard" />} />
          <Route path="/chat" element={<Placeholder title="Team Chat" />} />
          <Route path="/email" element={<Placeholder title="Email Inbox" />} />
          <Route path="/files" element={<Placeholder title="File Repository" />} />
        </Routes>
      </MainLayout>
    </Router>
  );
}

export default App;
