import React, { useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import { 
  Smile, 
  Pill, 
  Calendar, 
  TrendingUp, 
  AlertCircle,
  Clock,
  BookOpen,
  ClipboardCheck
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

const PatientDashboard = () => {
  const { user } = useAuth();
  const data = useMemo(() => storage.getPatientData(user!.id), [user]);

  const moodTrends = useMemo(() => {
    return data.moodLogs
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-7)
      .map(log => ({
        date: new Date(log.date).toLocaleDateString('en-US', { weekday: 'short' }),
        score: log.score
      }));
  }, [data.moodLogs]);

  const complianceRate = useMemo(() => {
    if (data.moodLogs.length === 0) return 0;
    const taken = data.moodLogs.filter(l => l.medicationTaken).length;
    return Math.round((taken / data.moodLogs.length) * 100);
  }, [data.moodLogs]);

  const upcomingAppointments = useMemo(() => {
    return data.appointments
      .filter(a => new Date(`${a.date}T${a.time}`) > new Date() && a.status !== 'rejected')
      .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime())
      .slice(0, 3);
  }, [data.appointments]);

  const stats = [
    { 
      name: 'Avg Mood Score', 
      value: data.moodLogs.length > 0 
        ? (data.moodLogs.reduce((acc, curr) => acc + curr.score, 0) / data.moodLogs.length).toFixed(1) 
        : 'N/A', 
      icon: Smile, 
      color: 'bg-blue-500' 
    },
    { 
      name: 'Med Compliance', 
      value: `${complianceRate}%`, 
      icon: Pill, 
      color: 'bg-teal-500' 
    },
    { 
      name: 'Next Appointment', 
      value: upcomingAppointments[0]?.date || 'None', 
      icon: Calendar, 
      color: 'bg-purple-500' 
    },
    { 
      name: 'Journal Entries', 
      value: data.journals.length, 
      icon: TrendingUp, 
      color: 'bg-orange-500' 
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user?.fullName}</h1>
        <p className="text-gray-500">How are you feeling today? Here's your wellness overview.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className={`${stat.color} p-3 rounded-xl text-white`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">{stat.name}</p>
              <p className="text-xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">Mood Trends (Last 7 Days)</h3>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={moodTrends}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0d9488" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#0d9488" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                  <YAxis domain={[0, 10]} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#0d9488" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Medication Adherence</h3>
            <div className="space-y-4">
              {data.medications.length > 0 ? (
                data.medications.map((med) => (
                  <div key={med.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-4">
                      <div className="bg-white p-2 rounded-lg shadow-sm">
                        <Pill className="w-5 h-5 text-teal-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{med.name}</p>
                        <p className="text-xs text-gray-500">{med.dosage} • {med.frequency}</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-teal-100 text-teal-700 text-xs font-bold rounded-full uppercase">
                      {med.status}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p>No medications prescribed yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Upcoming Sessions</h3>
            <div className="space-y-4">
              {upcomingAppointments.length > 0 ? (
                upcomingAppointments.map((app) => (
                  <div key={app.id} className="flex gap-4 p-4 border border-gray-100 rounded-xl">
                    <div className="bg-teal-50 text-teal-700 p-3 rounded-xl flex flex-col items-center justify-center min-w-[60px]">
                      <span className="text-xs font-bold uppercase">{new Date(app.date).toLocaleDateString('en-US', { month: 'short' })}</span>
                      <span className="text-lg font-extrabold">{new Date(app.date).getDate()}</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-900">{app.time}</p>
                      <p className="text-sm text-gray-500">Therapy Session</p>
                      <span className="text-xs text-gray-400 capitalize">{app.status}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>No upcoming appointments.</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-teal-600 p-6 rounded-2xl shadow-lg text-white">
            <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              <button className="bg-white/10 hover:bg-white/20 p-3 rounded-xl text-sm font-medium transition-colors text-left flex flex-col gap-2">
                <Smile className="w-5 h-5" />
                Log Mood
              </button>
              <button className="bg-white/10 hover:bg-white/20 p-3 rounded-xl text-sm font-medium transition-colors text-left flex flex-col gap-2">
                <BookOpen className="w-5 h-5" />
                New Journal
              </button>
              <button className="bg-white/10 hover:bg-white/20 p-3 rounded-xl text-sm font-medium transition-colors text-left flex flex-col gap-2">
                <ClipboardCheck className="w-5 h-5" />
                Assessment
              </button>
              <button className="bg-white/10 hover:bg-white/20 p-3 rounded-xl text-sm font-medium transition-colors text-left flex flex-col gap-2">
                <Calendar className="w-5 h-5" />
                Book Appt
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
