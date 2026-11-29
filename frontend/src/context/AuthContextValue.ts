import { createContext } from 'react';
import type { LoginPayload, Usuario } from '../types';

export interface AuthContextType {
  user: Usuario | null;
  isAuthenticated: boolean;
  loadingSession: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
