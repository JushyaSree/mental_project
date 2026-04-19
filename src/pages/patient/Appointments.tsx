import React, { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import { Calendar, Clock, Plus, User, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { motion } from 'motion/react';

const Appointments = () => {
  const { user } = useAuth();
  const doctors = useMemo(() => storage.getAll<any>('DOCTORS'), []);
  const appointments = useMemo(() => storage.getPatientData(user!.id).appointments, [user]);

  const [isBooking, setIsBooking] = useState(false);
  const [formData, setFormData] = useState({
    doctorId: '',
    date: '',
    time: '',
    notes: ''
  });
  const [isSuccess, setIsSuccess] = useState(false);

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const newAppointment = {
      id: uuidv4(),
      patientId: user!.id,
      doctorId: formData.doctorId,
      date: formData.date,
      time: formData.time,
      status: 'pending' as const,
      notes: formData.notes
    };
    storage.save('APPOINTMENTS', newAppointment);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      setIsBooking(false);
    }, 2000);
  };

  const sortedAppointments = [...appointments].sort((a, b) => 
    new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime()
  );

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Appointments</h1>
          <p className="text-gray-500">Schedule and manage your therapy sessions.</p>
        </div>
        <button
          onClick={() => setIsBooking(true)}
          className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-teal-600/20"
        >
          <Plus className="w-5 h-5" />
          Book New Session
        </button>
      </div>

      {isBooking && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 max-w-2xl mx-auto"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-6">Schedule Session</h2>
          <form onSubmit={handleBooking} className="space-y-6">
            {isSuccess && (
              <div className="bg-teal-50 text-teal-700 p-4 rounded-xl text-center font-medium">
                Appointment request sent successfully!
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Select Doctor</label>
                <select
                  required
                  value={formData.doctorId}
                  onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                >
                  <option value="">Choose a professional</option>
                  {doctors.map(doc => (
                    <option key={doc.id} value={doc.id}>Dr. {doc.fullName} ({doc.specialization})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Preferred Date</label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Preferred Time</label>
                <input
                  type="time"
                  required
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Reason for Session (Optional)</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                placeholder="Briefly describe what you'd like to discuss..."
              ></textarea>
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setIsBooking(false)}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold py-3 rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-teal-600/20"
              >
                Confirm Booking
              </button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Appointment History</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {sortedAppointments.length > 0 ? (
            sortedAppointments.map(app => {
              const doctor = doctors.find(d => d.id === app.doctorId);
              return (
                <div key={app.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="bg-teal-50 text-teal-700 p-3 rounded-xl flex flex-col items-center justify-center min-w-[64px]">
                      <span className="text-xs font-bold uppercase">{new Date(app.date).toLocaleDateString('en-US', { month: 'short' })}</span>
                      <span className="text-xl font-extrabold">{new Date(app.date).getDate()}</span>
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">Dr. {doctor?.fullName || 'Professional'}</h3>
                      <p className="text-sm text-gray-500">{doctor?.specialization || 'Mental Health Specialist'}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <Clock className="w-3 h-3" />
                          {app.time}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase ${
                      app.status === 'approved' ? 'bg-teal-100 text-teal-700' :
                      app.status === 'pending' ? 'bg-blue-100 text-blue-700' :
                      app.status === 'rejected' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {app.status === 'approved' && <CheckCircle2 className="w-3 h-3" />}
                      {app.status === 'pending' && <Clock className="w-3 h-3" />}
                      {app.status === 'rejected' && <XCircle className="w-3 h-3" />}
                      {app.status}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-12 text-center text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p className="font-medium">No appointments found.</p>
              <p className="text-sm">Book your first session to get started.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Appointments;
