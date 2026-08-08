import { createContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { upsertProfile } from '@/api/profiles';
import { auth } from '@/config/firebase';
import {
  registerWithEmail,
  loginWithEmail,
  logout as logoutRequest,
  resetPassword as resetPasswordRequest,
} from '@/firebase/auth';

export interface AuthContextValue {
  currentUser: User | null;
  loading: boolean;
  register: (email: string, password: string, displayName: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  // Starts true so ProtectedRoute doesn't redirect before Firebase has had
  // a chance to restore the persisted session on page load/refresh.
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (user) => {
    setCurrentUser(user);

    if (user) {
      try {
       await upsertProfile({
  firebase_uid: user.uid,
  username: user.displayName ?? user.email?.split('@')[0] ?? 'User',
  email: user.email,
  avatar_url: user.photoURL,
  bio: null,
});
      } catch (err) {
        console.error('Failed to create/update Supabase profile:', err);
      }
    }

    setLoading(false);
  });

  return unsubscribe;
}, []);

  const value: AuthContextValue = {
    currentUser,
    loading,
    register: async (email, password, displayName) => {
      await registerWithEmail(email, password, displayName);
    },
    login: async (email, password) => {
      await loginWithEmail(email, password);
    },
    logout: async () => {
      await logoutRequest();
    },
    resetPassword: async (email) => {
      await resetPasswordRequest(email);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
