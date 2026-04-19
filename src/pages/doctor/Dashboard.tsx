import React, { useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import { 
  Users, 
  Calendar, 
  TrendingUp, 
  AlertCircle,
  Clock,
  ArrowRight,
  CheckCircle2,
  Activity
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Link } from 'react-router-dom';

const DoctorDashboard = () => {
  const { user } = useAuth();
  const patients = useMemo(() => storage.getDoctorPatients(user!.id), [user]);
  const appointments = useMemo(() => storage.getAll<any>('APPOINTMENTS').filter(a => a.doctorId === user!.id), [user]);

  const pendingAppointments = appointments.filter(a => a.status === 'pending');
  const upcomingAppointments = appointments
    .filter(a => new Date(`${a.date}T${a.time}`) > new Date() && a.status === 'approved')
    .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime())
    .slice(0, 5);

  const complianceStats = useMemo(() => {
    return patients.map(p => {
      const data = storage.getPatientData(p.id);
      const logs = data.moodLogs;
      const taken = logs.filter(l => l.medicationTaken).length;
      const rate = logs.length > 0 ? Math.round((taken / logs.length) * 100) : 0;
      return { name: p.fullName.split(' ')[0], rate };
    }).slice(0, 5);
  }, [patients]);

  const stats = [
    { name: 'Total Patients', value: patients.length, icon: Users, color: 'bg-blue-500' },
    { name: 'Pending Requests', value: pendingAppointments.length, icon: AlertCircle, color: 'bg-orange-500' },
    { name: 'Today Sessions', value: upcomingAppointments.filter(a => a.date === new Date().toISOString().split('T')[0]).length, icon: Calendar, color: 'bg-teal-500' },
    { name: 'Avg Compliance', value: complianceStats.length > 0 ? `${Math.round(complianceStats.reduce((a, b) => a + b.rate, 0) / complianceStats.length)}%` : 'N/A', icon: Activity, color: 'bg-purple-500' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Professional Dashboard</h1>
        <p className="text-gray-500">Overview of your patients and upcoming clinical sessions.</p>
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
          {/* Patient Compliance Chart */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Patient Medication Compliance</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={complianceStats}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                  <Tooltip 
                    cursor={{ fill: '#f9fafb' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="rate" radius={[4, 4, 0, 0]}>
                    {complianceStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.rate > 80 ? '#0d9488' : entry.rate > 50 ? '#3b82f6' : '#f97316'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Patient Activity */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900">Recent Patient Activity</h3>
              <Link to="/doctor/patients" className="text-teal-600 text-sm font-bold hover:underline">View All</Link>
            </div>
            <div className="divide-y divide-gray-100">
              {patients.slice(0, 5).map(patient => {
                const data = storage.getPatientData(patient.id);
                const lastMood = data.moodLogs[data.moodLogs.length - 1];
                return (
                  <div key={patient.id} className="p-6 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-bold">
                        {patient.fullName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900">{patient.fullName}</p>
                        <p className="text-xs text-gray-500">{patient.condition || 'General Wellness'}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-bold ${lastMood?.score > 7 ? 'text-teal-600' : 'text-orange-600'}`}>
                        Mood: {lastMood?.score || 'N/A'}
                      </p>
                      <p className="text-xs text-gray-400">Last log: {lastMood ? new Date(lastMood.date).toLocaleDateString() : 'Never'}</p>
                    </div>
                  </div>
                );
              })}
              {patients.length === 0 && (
                <div className="p-12 text-center text-gray-500">
                  <p>No patients assigned yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          {/* Upcoming Sessions */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Today's Schedule</h3>
            <div className="space-y-4">
              {upcomingAppointments.length > 0 ? (
                upcomingAppointments.map(app => {
                  const patient = storage.getById<any>('PATIENTS', app.patientId);
                  return (
                    <div key={app.id} className="flex gap-4 p-4 border border-gray-100 rounded-xl">
                      <div className="bg-teal-50 text-teal-700 p-3 rounded-xl flex flex-col items-center justify-center min-w-[60px]">
                        <span className="text-xs font-bold uppercase">{new Date(app.date).toLocaleDateString('en-US', { month: 'short' })}</span>
                        <span className="text-lg font-extrabold">{new Date(app.date).getDate()}</span>
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-gray-900">{app.time}</p>
                        <p className="text-sm text-gray-500">{patient?.fullName}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <CheckCircle2 className="w-3 h-3 text-teal-500" />
                          <span className="text-xs text-teal-500 font-bold uppercase">Confirmed</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>No sessions scheduled for today.</p>
                </div>
              )}
            </div>
          </div>

          {/* Pending Requests */}
          <div className="bg-orange-50 p-6 rounded-2xl border border-orange-100">
            <h3 className="text-lg font-bold text-orange-800 mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Pending Requests
            </h3>
            <div className="space-y-3">
              {pendingAppointments.slice(0, 3).map(app => {
                const patient = storage.getById<any>('PATIENTS', app.patientId);
                return (
                  <div key={app.id} className="bg-white p-3 rounded-xl shadow-sm border border-orange-100 flex items-center justify-between">
                    <div className="text-sm">
                      <p className="font-bold text-gray-900">{patient?.fullName}</p>
                      <p className="text-xs text-gray-500">{app.date} • {app.time}</p>
                    </div>
                    <button className="text-teal-600 hover:text-teal-700">
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
              {pendingAppointments.length === 0 && (
                <p className="text-sm text-orange-600 italic">All caught up!</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
