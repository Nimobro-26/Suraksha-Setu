import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { signInAnonymously, onAuthStateChanged, signOut, User as FirebaseUser } from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';

export interface User {
  id: string;
  name: string;
  phone: string;
  city: string;
  reportsCount: number;
  joinedDate: string;
}

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (phone: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const joinedDateStr = () => {
  const d = new Date();
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        try {
          const ref = doc(db, 'users', firebaseUser.uid);
          const snap = await getDoc(ref);
          if (snap.exists()) {
            setUser({ id: firebaseUser.uid, ...snap.data() } as User);
          }
        } catch (e) {
          console.error('Failed to load user profile:', e);
        }
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });
    return unsub;
  }, []);

  const login = async (phone: string, name?: string) => {
    setIsLoading(true);
    try {
      const cred = await signInAnonymously(auth);
      const uid = cred.user.uid;
      const profile: Omit<User, 'id'> = {
        name: name || 'Citizen',
        phone,
        city: 'New Delhi',
        reportsCount: 0,
        joinedDate: joinedDateStr(),
      };
      const ref = doc(db, 'users', uid);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, { ...profile, createdAt: serverTimestamp() });
      } else {
        await updateDoc(ref, { phone, name: name || snap.data().name });
      }
      const fresh = await getDoc(ref);
      setUser({ id: uid, ...fresh.data() } as User);
    } catch (e) {
      console.error('Login failed:', e);
      throw e;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  const updateUser = async (updates: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
    try {
      const ref = doc(db, 'users', user.id);
      const { id, ...rest } = updated;
      await updateDoc(ref, rest as Record<string, unknown>);
    } catch (e) {
      console.error('Failed to update user:', e);
    }
  };

  const value = useMemo(
    () => ({ user, isLoading, isAuthenticated: !!user, login, logout, updateUser }),
    [user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
