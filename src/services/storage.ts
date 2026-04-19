import { 
  Patient, Doctor, Appointment, MoodLog, Medication, 
  JournalEntry, Assessment, Message, TherapyNote 
} from '../types';

const STORAGE_KEYS = {
  PATIENTS: 'dmh_patients',
  DOCTORS: 'dmh_doctors',
  APPOINTMENTS: 'dmh_appointments',
  MOOD_LOGS: 'dmh_mood_logs',
  MEDICATIONS: 'dmh_medications',
  JOURNALS: 'dmh_journals',
  ASSESSMENTS: 'dmh_assessments',
  MESSAGES: 'dmh_messages',
  THERAPY_NOTES: 'dmh_therapy_notes',
  CURRENT_USER: 'dmh_current_user'
};

const get = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

const set = <T>(key: string, data: T[]): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const storage = {
  // Generic CRUD
  getAll: <T>(key: keyof typeof STORAGE_KEYS): T[] => get(STORAGE_KEYS[key]),
  
  getById: <T extends { id: string }>(key: keyof typeof STORAGE_KEYS, id: string): T | undefined => {
    return get<T>(STORAGE_KEYS[key]).find(item => item.id === id);
  },

  save: <T extends { id: string }>(key: keyof typeof STORAGE_KEYS, item: T): void => {
    const items = get<T>(STORAGE_KEYS[key]);
    const index = items.findIndex(i => i.id === item.id);
    if (index > -1) {
      items[index] = item;
    } else {
      items.push(item);
    }
    set(STORAGE_KEYS[key], items);
  },

  delete: (key: keyof typeof STORAGE_KEYS, id: string): void => {
    const items = get<{ id: string }>(STORAGE_KEYS[key]);
    set(STORAGE_KEYS[key], items.filter(i => i.id !== id));
  },

  // Auth specific
  setCurrentUser: (user: any) => localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user)),
  getCurrentUser: () => {
    const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return user ? JSON.parse(user) : null;
  },
  clearCurrentUser: () => localStorage.removeItem(STORAGE_KEYS.CURRENT_USER),

  // Specialized queries
  getPatientData: (patientId: string) => ({
    moodLogs: get<MoodLog>(STORAGE_KEYS.MOOD_LOGS).filter(l => l.patientId === patientId),
    medications: get<Medication>(STORAGE_KEYS.MEDICATIONS).filter(m => m.patientId === patientId),
    appointments: get<Appointment>(STORAGE_KEYS.APPOINTMENTS).filter(a => a.patientId === patientId),
    journals: get<JournalEntry>(STORAGE_KEYS.JOURNALS).filter(j => j.patientId === patientId),
    assessments: get<Assessment>(STORAGE_KEYS.ASSESSMENTS).filter(as => as.patientId === patientId),
  }),

  getDoctorPatients: (doctorId: string) => {
    const appointments = get<Appointment>(STORAGE_KEYS.APPOINTMENTS).filter(a => a.doctorId === doctorId);
    const patientIds = Array.from(new Set(appointments.map(a => a.patientId)));
    return get<Patient>(STORAGE_KEYS.PATIENTS).filter(p => patientIds.includes(p.id));
  }
};
