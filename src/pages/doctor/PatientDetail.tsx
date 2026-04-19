import React, { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { storage } from '../../services/storage';
import { 
  User, 
  Activity, 
  Pill, 
  Calendar, 
  ClipboardCheck, 
  BookOpen, 
  Plus, 
  Save,
  ChevronLeft,
  Clock
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '../../context/AuthContext';

const PatientDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { user: doctor } = useAuth();
  const patient = useMemo(() => storage.getById<any>('PATIENTS', id!), [id]);
  const data = useMemo(() => storage.getPatientData(id!), [id]);

  const [noteContent, setNoteContent] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);

  const moodTrends = useMemo(() => {
    return data.moodLogs
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-10)
      .map(log => ({
        date: new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        score: log.score
      }));
  }, [data.moodLogs]);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    const note = {
      id: uuidv4(),
      patientId: id!,
      doctorId: doctor!.id,
      date: new Date().toISOString(),
      content: noteContent,
      isPrivate
    };
    storage.save('THERAPY_NOTES', note);
    setNoteContent('');
    alert('Note saved successfully!');
  };

  if (!patient) return <div>Patient not found.</div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Link to="/doctor/patients" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ChevronLeft className="w-6 h-6 text-gray-500" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{patient.fullName}</h1>
          <p className="text-gray-500">Patient ID: {patient.id.slice(0, 8)} • {patient.age} years • {patient.gender}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Mood Analytics */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Activity className="w-5 h-5 text-teal-600" />
              Mood & Wellness Trends
            </h3>
            <div className="h-72">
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

          {/* Assessment Results */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-blue-600" />
              Clinical Assessments
            </h3>
            <div className="space-y-4">
              {data.assessments.length > 0 ? (
                data.assessments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(as => (
                  <div key={as.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div>
                      <p className="font-bold text-gray-900 capitalize">{as.type} Assessment</p>
                      <p className="text-xs text-gray-500">{new Date(as.date).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-bold ${as.category.includes('Severe') || as.category.includes('High') ? 'text-red-600' : 'text-teal-600'}`}>
                        {as.category}
                      </p>
                      <p className="text-xs text-gray-400">Score: {as.score}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center py-8 text-gray-400 italic">No assessments completed yet.</p>
              )}
            </div>
          </div>

          {/* Therapy Notes */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-purple-600" />
              Therapy Session Notes
            </h3>
            <form onSubmit={handleAddNote} className="space-y-4 mb-8">
              <textarea
                required
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                placeholder="Add a new session note..."
              ></textarea>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPrivate}
                    onChange={(e) => setIsPrivate(e.target.checked)}
                    className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500"
                  />
                  Private Note (Not visible to patient)
                </label>
                <button
                  type="submit"
                  className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-6 py-2 rounded-xl transition-all flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Save Note
                </button>
              </div>
            </form>

            <div className="space-y-4">
              {storage.getAll<any>('THERAPY_NOTES').filter(n => n.patientId === id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(note => (
                <div key={note.id} className={`p-4 rounded-xl border ${note.isPrivate ? 'bg-purple-50 border-purple-100' : 'bg-gray-50 border-gray-100'}`}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-gray-400 uppercase">{new Date(note.date).toLocaleDateString()}</span>
                    {note.isPrivate && <span className="text-[10px] font-bold text-purple-600 uppercase tracking-wider">Private</span>}
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">{note.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          {/* Patient Info Card */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Patient Profile</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase">Emergency Contact</p>
                  <p className="text-sm text-gray-900">{patient.emergencyContact}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Activity className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-xs text-gray-400 font-bold uppercase">Condition</p>
                  <p className="text-sm text-gray-900">{patient.condition || 'Not specified'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Medication Management */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900">Active Medications</h3>
              <button className="text-teal-600 p-1 hover:bg-teal-50 rounded-lg transition-colors">
                <Plus className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              {data.medications.filter(m => m.status === 'active').map(med => (
                <div key={med.id} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="flex items-center gap-3 mb-2">
                    <Pill className="w-4 h-4 text-teal-600" />
                    <p className="font-bold text-gray-900">{med.name}</p>
                  </div>
                  <p className="text-xs text-gray-500">{med.dosage} • {med.frequency}</p>
                </div>
              ))}
              {data.medications.filter(m => m.status === 'active').length === 0 && (
                <p className="text-center py-4 text-gray-400 text-sm italic">No active medications.</p>
              )}
            </div>
          </div>

          {/* Compliance Summary */}
          <div className="bg-teal-600 p-6 rounded-2xl shadow-lg text-white">
            <h3 className="text-lg font-bold mb-4">Compliance Summary</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Medication Adherence</span>
                  <span>85%</span>
                </div>
                <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-white h-full" style={{ width: '85%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Mood Log Frequency</span>
                  <span>92%</span>
                </div>
                <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-white h-full" style={{ width: '92%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDetail;
