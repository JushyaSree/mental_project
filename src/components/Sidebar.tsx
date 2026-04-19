import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  User, 
  Calendar, 
  Pill, 
  Smile, 
  BookOpen, 
  ClipboardCheck, 
  MessageSquare, 
  LogOut,
  Users,
  Bell,
  ShieldAlert
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const patientLinks: { name: string; icon: any; path: string; color?: string }[] = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/patient' },
    { name: 'Mood Tracker', icon: Smile, path: '/patient/mood' },
    { name: 'Medications', icon: Pill, path: '/patient/meds' },
    { name: 'Appointments', icon: Calendar, path: '/patient/appointments' },
    { name: 'Assessments', icon: ClipboardCheck, path: '/patient/assessments' },
    { name: 'Journal', icon: BookOpen, path: '/patient/journal' },
    { name: 'Profile', icon: User, path: '/patient/profile' },
    { name: 'Emergency', icon: ShieldAlert, path: '/patient/emergency', color: 'text-red-500' },
  ];

  const doctorLinks: { name: string; icon: any; path: string; color?: string }[] = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/doctor' },
    { name: 'My Patients', icon: Users, path: '/doctor/patients' },
    { name: 'Appointments', icon: Calendar, path: '/doctor/appointments' },
    { name: 'Messages', icon: MessageSquare, path: '/doctor/messages' },
    { name: 'Profile', icon: User, path: '/doctor/profile' },
  ];

  const links = user?.role === 'patient' ? patientLinks : doctorLinks;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen sticky top-0">
      <div className="p-6">
        <h1 className="text-xl font-bold text-teal-600 flex items-center gap-2">
          <ShieldAlert className="w-6 h-6" />
          <span>DMH System</span>
        </h1>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {links.map((link) => (
          <Link
            key={link.path}
            to={link.path}
            className={cn(
              "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors",
              location.pathname === link.path
                ? "bg-teal-50 text-teal-700"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
              link.color
            )}
          >
            <link.icon className="w-5 h-5" />
            {link.name}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-3 px-4 py-3 mb-2">
          <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-bold text-xs">
            {user?.fullName.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">{user?.fullName}</p>
            <p className="text-xs text-gray-500 truncate capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium text-gray-600 rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
