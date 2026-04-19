import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { storage } from '../services/storage';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, role: UserRole) => Promise<boolean>;
  register: (userData: any, role: UserRole) => Promise<boolean>;
  logout: () => void;
  updateUser: (userData: User) => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedUser = storage.getCurrentUser();
    if (savedUser) {
      setUser(savedUser);
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string, role: UserRole) => {
    const collection = role === 'patient' ? 'PATIENTS' : 'DOCTORS';
    const users = storage.getAll<any>(collection);
    const foundUser = users.find(u => u.email === email && u.password === password);
    
    if (foundUser) {
      const { password: _, ...userWithoutPassword } = foundUser;
      const sessionUser = { ...userWithoutPassword, role };
      setUser(sessionUser);
      storage.setCurrentUser(sessionUser);
      return true;
    }
    return false;
  };

  const register = async (userData: any, role: UserRole) => {
    const collection = role === 'patient' ? 'PATIENTS' : 'DOCTORS';
    const users = storage.getAll<any>(collection);
    
    if (users.some(u => u.email === userData.email)) {
      return false;
    }

    storage.save(collection, userData);
    return true;
  };

  const logout = () => {
    setUser(null);
    storage.clearCurrentUser();
  };

  const updateUser = (userData: User) => {
    setUser(userData);
    storage.setCurrentUser(userData);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
