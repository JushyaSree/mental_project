import React, { useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import { Users, Search, Filter, ArrowRight, Activity, TrendingUp, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const PatientList = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  
  const patients = useMemo(() => {
    const allPatients = storage.getDoctorPatients(user!.id);
    return allPatients.filter(p => p.fullName.toLowerCase().includes(searchQuery.toLowerCase()) || p.email.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [user, searchQuery]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Patient Management</h1>
          <p className="text-gray-500">Monitor and manage your assigned patients.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search patients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 shadow-sm"
            />
          </div>
          <button className="p-2 bg-white border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-50 shadow-sm transition-colors">
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {patients.length > 0 ? (
          patients.map(patient => {
            const data = storage.getPatientData(patient.id);
            const lastMood = data.moodLogs[data.moodLogs.length - 1];
            const taken = data.moodLogs.filter(l => l.medicationTaken).length;
            const complianceRate = data.moodLogs.length > 0 ? Math.round((taken / data.moodLogs.length) * 100) : 0;

            return (
              <div key={patient.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all group">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-teal-100 flex items-center justify-center text-teal-700 font-bold text-lg">
                        {patient.fullName.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">{patient.fullName}</h3>
                        <p className="text-xs text-gray-500">{patient.email}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                      complianceRate > 80 ? 'bg-teal-100 text-teal-700' :
                      complianceRate > 50 ? 'bg-blue-100 text-blue-700' :
                      'bg-orange-100 text-orange-700'
                    }`}>
                      {complianceRate}% Compliance
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-2 text-gray-400 mb-1">
                        <Activity className="w-3 h-3" />
                        <span className="text-[10px] font-bold uppercase">Last Mood</span>
                      </div>
                      <p className="text-lg font-bold text-gray-900">{lastMood?.score || 'N/A'}</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-2 text-gray-400 mb-1">
                        <TrendingUp className="w-3 h-3" />
                        <span className="text-[10px] font-bold uppercase">Sessions</span>
                      </div>
                      <p className="text-lg font-bold text-gray-900">{data.appointments.length}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                    <div className="flex items-center gap-2">
                      <AlertCircle className={`w-4 h-4 ${complianceRate < 50 ? 'text-red-500' : 'text-gray-300'}`} />
                      <span className="text-xs text-gray-500">
                        {complianceRate < 50 ? 'Needs Attention' : 'Stable Progress'}
                      </span>
                    </div>
                    <Link 
                      to={`/doctor/patients/${patient.id}`}
                      className="text-teal-600 font-bold text-sm flex items-center gap-1 hover:gap-2 transition-all"
                    >
                      View Details
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-20 text-center text-gray-400">
            <Users className="w-16 h-16 mx-auto mb-4 opacity-10" />
            <p className="text-lg font-medium">No patients found.</p>
            <p className="text-sm">Assigned patients will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientList;
