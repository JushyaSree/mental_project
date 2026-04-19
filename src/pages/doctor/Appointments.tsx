import React, { useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import { Calendar, Clock, CheckCircle2, XCircle, AlertCircle, Search, Filter, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Appointment } from '../../types';

const DoctorAppointments = () => {
  const { user } = useAuth();
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const appointments = useMemo(() => {
    const all = storage.getAll<Appointment>('APPOINTMENTS').filter(a => a.doctorId === user!.id);
    return all.filter(a => {
      const matchesFilter = filter === 'all' || a.status === filter;
      const patient = storage.getById<any>('PATIENTS', a.patientId);
      const matchesSearch = patient?.fullName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    }).sort((a, b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime());
  }, [user, filter, searchQuery]);

  const handleStatusUpdate = (id: string, status: Appointment['status']) => {
    const app = storage.getById<Appointment>('APPOINTMENTS', id);
    if (app) {
      storage.save('APPOINTMENTS', { ...app, status });
      window.location.reload(); // Simple refresh for prototype
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Appointment Management</h1>
          <p className="text-gray-500">Review and manage your clinical schedule.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search patient..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 shadow-sm"
            />
          </div>
          <div className="flex p-1 bg-gray-100 rounded-lg">
            {(['all', 'pending', 'approved', 'completed'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all capitalize ${
                  filter === f ? 'bg-white text-teal-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="divide-y divide-gray-100">
          {appointments.length > 0 ? (
            appointments.map((app) => {
              const patient = storage.getById<any>('PATIENTS', app.patientId);
              return (
                <div key={app.id} className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="bg-teal-50 text-teal-700 p-3 rounded-xl flex flex-col items-center justify-center min-w-[64px]">
                      <span className="text-xs font-bold uppercase">{new Date(app.date).toLocaleDateString('en-US', { month: 'short' })}</span>
                      <span className="text-xl font-extrabold">{new Date(app.date).getDate()}</span>
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{patient?.fullName}</h3>
                      <p className="text-sm text-gray-500">{patient?.email}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <Clock className="w-3 h-3" />
                          {app.time}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <User className="w-3 h-3" />
                          Age: {patient?.age}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase ${
                      app.status === 'approved' ? 'bg-teal-100 text-teal-700' :
                      app.status === 'pending' ? 'bg-blue-100 text-blue-700' :
                      app.status === 'rejected' ? 'bg-red-100 text-red-700' :
                      app.status === 'completed' ? 'bg-gray-100 text-gray-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {app.status === 'approved' && <CheckCircle2 className="w-3 h-3" />}
                      {app.status === 'pending' && <Clock className="w-3 h-3" />}
                      {app.status === 'rejected' && <XCircle className="w-3 h-3" />}
                      {app.status}
                    </div>

                    {app.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleStatusUpdate(app.id, 'approved')}
                          className="px-4 py-2 bg-teal-600 text-white text-xs font-bold rounded-lg hover:bg-teal-700 transition-colors"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(app.id, 'rejected')}
                          className="px-4 py-2 bg-red-50 text-red-600 text-xs font-bold rounded-lg hover:bg-red-100 transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    )}

                    {app.status === 'approved' && (
                      <button
                        onClick={() => handleStatusUpdate(app.id, 'completed')}
                        className="px-4 py-2 bg-gray-100 text-gray-600 text-xs font-bold rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        Mark Completed
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-20 text-center text-gray-400">
              <Calendar className="w-16 h-16 mx-auto mb-4 opacity-10" />
              <p className="text-lg font-medium">No appointments found.</p>
              <p className="text-sm">When patients book sessions, they will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorAppointments;
