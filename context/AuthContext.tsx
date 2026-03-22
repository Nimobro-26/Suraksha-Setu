import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';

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

const DEVICE_ID_KEY = 'suraksha_device_id';
const USER_KEY = 'suraksha_user';

function generateDeviceId(): string {
  return 'uid_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

async function getOrCreateDeviceId(): Promise<string> {
  let id = await AsyncStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = generateDeviceId();
    await AsyncStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

function joinedDateStr(): string {
  return new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const cached = await AsyncStorage.getItem(USER_KEY);
      if (cached) {
        const parsed: User = JSON.parse(cached);
        setUser(parsed);
        syncFromFirestore(parsed.id).catch(() => {});
      }
    } catch (e) {
      console.error('Failed to load user:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const syncFromFirestore = async (uid: string) => {
    try {
      const ref = doc(db, 'users', uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const remote = { id: uid, ...snap.data() } as User;
        setUser(remote);
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(remote));
      }
    } catch {
    }
  };

  const login = async (phone: string, name?: string) => {
    const uid = await getOrCreateDeviceId();
    const profile: User = {
      id: uid,
      name: name || 'Citizen',
      phone,
      city: 'New Delhi',
      reportsCount: 0,
      joinedDate: joinedDateStr(),
    };

    setUser(profile);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(profile));

    try {
      const ref = doc(db, 'users', uid);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await setDoc(ref, { ...profile, createdAt: serverTimestamp() });
      } else {
        await updateDoc(ref, { phone, name: name || snap.data().name });
        const fresh = { id: uid, ...snap.data(), phone, name: name || snap.data().name } as User;
        setUser(fresh);
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(fresh));
      }
    } catch (e) {
      console.warn('Firestore sync failed, using local profile:', e);
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem(USER_KEY);
    setUser(null);
  };

  const updateUser = async (updates: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(updated));
    try {
      const { id, ...rest } = updated;
      await updateDoc(doc(db, 'users', user.id), rest as Record<string, unknown>);
    } catch (e) {
      console.warn('Firestore updateUser failed:', e);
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
