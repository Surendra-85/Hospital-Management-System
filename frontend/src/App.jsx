import React from 'react';
import { Routes, Route, BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

// Pages
import LandingPage from './pages/LandingPage.jsx';
import Login from './pages/Login.jsx';
import AIHealthHub from './pages/AIHealthHub.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import PatientDashboard from './pages/PatientDashboard.jsx';
import DoctorDashboard from './pages/DoctorDashboard.jsx';
import ReceptionDashboard from './pages/ReceptionDashboard.jsx';
import EmergencyDashboard from './pages/EmergencyDashboard.jsx';
import PharmacyDashboard from './pages/PharmacyDashboard.jsx';
import LabDashboard from './pages/LabDashboard.jsx';

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/ai-hub" element={<AIHealthHub />} />

          {/* Protected Dashboards (with Role access controls) */}
          <Route 
            path="/admin-dashboard" 
            element={
              <ProtectedRoute allowedRoles={['admin', 'super_admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/patient-dashboard" 
            element={
              <ProtectedRoute allowedRoles={['patient']}>
                <PatientDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/doctor-dashboard" 
            element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <DoctorDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/reception-dashboard" 
            element={
              <ProtectedRoute allowedRoles={['receptionist']}>
                <ReceptionDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/emergency-dashboard" 
            element={
              <ProtectedRoute allowedRoles={['nurse']}>
                <EmergencyDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/pharmacy-dashboard" 
            element={
              <ProtectedRoute allowedRoles={['pharmacist']}>
                <PharmacyDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/lab-dashboard" 
            element={
              <ProtectedRoute allowedRoles={['lab_technician']}>
                <LabDashboard />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
