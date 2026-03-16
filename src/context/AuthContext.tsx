import React, { createContext, useContext, useState, ReactNode } from 'react';
import { MOCK_USERS } from '../data/mockData';

type Role = 'admin' | 'faculty' | 'student' | null;

interface User {
  id: string;
  role: Role;
  name: string;
  email?: string;
  rollNumber?: string;
  department?: string;
  attendance?: number;
  year?: string;
  parentEmail?: string;
  classes?: string[];
  avatar?: string | null;
}

interface AuthContextType {
  user: User | null;
  role: Role;
  login: (identifier: string, password: string, role: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = async (identifier: string, password: string, role: string): Promise<boolean> => {
    setIsLoading(true);
    await new Promise(r => setTimeout(r, 1000)); // simulate network

    if (role === 'admin') {
      if (identifier === MOCK_USERS.admin.email && password === MOCK_USERS.admin.password) {
        setUser({ ...MOCK_USERS.admin, role: 'admin' });
        setIsLoading(false);
        return true;
      }
    } else if (role === 'faculty') {
      const fac = MOCK_USERS.faculty.find(f => f.email === identifier && f.password === password);
      if (fac) {
        setUser({ ...fac, role: 'faculty' });
        setIsLoading(false);
        return true;
      }
    } else if (role === 'student') {
      const stu = MOCK_USERS.students.find(s => s.rollNumber === identifier && s.password === password);
      if (stu) {
        setUser({ ...stu, role: 'student' });
        setIsLoading(false);
        return true;
      }
    }
    setIsLoading(false);
    return false;
  };

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider value={{ user, role: user?.role ?? null, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
