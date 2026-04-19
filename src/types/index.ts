export type UserRole = 'patient' | 'doctor';

export interface User {
  id: string;
  role: UserRole;
  fullName: string;
  email: string;
  phone: string;
  password?: string;
}

export interface Patient extends User {
  age: number;
  gender: string;
  emergencyContact: string;
  condition?: string;
  doctorId?: string; // Assigned doctor
}

export interface Doctor extends User {
  qualification: string;
  specialization: string;
  licenseNumber: string;
  experience: number;
}

export interface MoodLog {
  id: string;
  patientId: string;
  date: string;
  score: number; // 1-10
  emotions: string[];
  notes: string;
  sleepHours: number;
  medicationTaken: boolean;
}

export interface Medication {
  id: string;
  patientId: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  startDate: string;
  status: 'active' | 'completed' | 'discontinued';
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  time: string;
  status: 'pending' | 'approved' | 'rejected' | 'rescheduled' | 'completed';
  notes?: string;
}

export interface JournalEntry {
  id: string;
  patientId: string;
  date: string;
  title: string;
  content: string;
}

export interface Assessment {
  id: string;
  patientId: string;
  date: string;
  type: 'depression' | 'anxiety' | 'stress';
  score: number;
  category: string;
  answers: Record<string, number>;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string;
  read: boolean;
}

export interface TherapyNote {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  content: string;
  isPrivate: boolean;
}
