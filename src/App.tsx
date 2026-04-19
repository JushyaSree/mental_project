import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';

import PatientDashboard from './pages/patient/Dashboard';
import MoodTracker from './pages/patient/MoodTracker';
import Medications from './pages/patient/Medications';
import Appointments from './pages/patient/Appointments';
import Assessments from './pages/patient/Assessments';
import Journal from './pages/patient/Journal';
import PatientProfile from './pages/patient/Profile';

// Doctor Pages
import DoctorDashboard from './pages/doctor/Dashboard';
import PatientList from './pages/doctor/PatientList';
import PatientDetail from './pages/doctor/PatientDetail';
import DoctorProfile from './pages/doctor/Profile';
import DoctorAppointments from './pages/doctor/Appointments';
import DoctorMessages from './pages/doctor/Messages';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Patient Routes */}
          <Route path="/patient" element={<Layout />}>
            <Route index element={<PatientDashboard />} />
            <Route path="mood" element={<MoodTracker />} />
            <Route path="meds" element={<Medications />} />
            <Route path="appointments" element={<Appointments />} />
            <Route path="assessments" element={<Assessments />} />
            <Route path="journal" element={<Journal />} />
            <Route path="profile" element={<PatientProfile />} />
            <Route path="emergency" element={<div className="p-8 bg-white rounded-2xl shadow-sm border border-gray-100">Emergency Support Contacts</div>} />
          </Route>

          {/* Doctor Routes */}
          <Route path="/doctor" element={<Layout />}>
            <Route index element={<DoctorDashboard />} />
            <Route path="patients" element={<PatientList />} />
            <Route path="patients/:id" element={<PatientDetail />} />
            <Route path="appointments" element={<DoctorAppointments />} />
            <Route path="messages" element={<DoctorMessages />} />
            <Route path="profile" element={<DoctorProfile />} />
          </Route>

          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
