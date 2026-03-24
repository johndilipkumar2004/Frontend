import React, { createContext, useContext, useState, ReactNode } from 'react';
import { apiLogin, clearAuthToken } from '../utils/api';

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
  token?: string;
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
    console.log('🔐 Attempting login:', { identifier, role, url: 'http://10.167.201.85:8000/auth/login' });

    try {
      const result = await apiLogin(identifier.trim(), password, role);
      console.log('📡 API result:', JSON.stringify(result));

      if (result.error || !result.data) {
        console.log('❌ Login error:', result.error);
        setIsLoading(false);
        return false;
      }

      const userData = result.data.user;
      const token = result.data.access_token;

      console.log('✅ Login success:', userData?.name, userData?.role);

      setUser({
        id: userData.id,
        role: userData.role as Role,
        name: userData.name,
        email: userData.email,
        rollNumber: userData.rollNumber || userData.roll_number || userData.student_id,
        department: userData.department,
        attendance: userData.attendance || 0,
        year: userData.year ? String(userData.year) : undefined,
        parentEmail: userData.parent_email,
        avatar: userData.avatar_url || null,
        token: token,
      });

      setIsLoading(false);
      return true;

    } catch (error: any) {
      console.log('💥 Login exception type:', error?.name);
      console.log('💥 Login exception message:', error?.message);
      console.log('💥 Full error:', JSON.stringify(error));
      setIsLoading(false);
      return false;
    }
  };

  const logout = () => {
    clearAuthToken();
    setUser(null);
  };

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
