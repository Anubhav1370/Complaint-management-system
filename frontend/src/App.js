import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ToastContainer } from 'react-toastify';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SubmitGrievance from './pages/SubmitGrievance';
import TrackGrievance from './pages/TrackGrievance';
import PublicGrievance from './pages/PublicGrievance';
import StudentLogin from './pages/StudentLogin';
import ComplaintDetail from './pages/ComplaintDetail';
import FAQ from './pages/FAQ';
import Contact from './pages/Contact';
import Sitemap from './pages/Sitemap';

import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <div className="App">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/user/login" element={<StudentLogin />} />
            <Route path="/administrator/login" element={<Navigate to="/login" replace />} />
            <Route path="/submit" element={<SubmitGrievance />} />
            <Route path="/track/:complaintId?" element={<TrackGrievance />} />
            <Route path="/public" element={<PublicGrievance />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/sitemap" element={<Sitemap />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/complaint/:id"
              element={
                <ProtectedRoute>
                  <ComplaintDetail />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
        <ToastContainer position="top-right" autoClose={5000} theme="light" />
      </div>
    </AuthProvider>
  );
}

export default App;
