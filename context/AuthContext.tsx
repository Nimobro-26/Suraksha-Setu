import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useMemo,
  ReactNode,
} from 'react';
import { Platform, Alert } from 'react-native';
import {
  onAuthStateChanged,
  signOut,
  signInWithPhoneNumber,
  GoogleAuthProvider,
  signInWithPopup,
  ConfirmationResult,
  User as FirebaseUser,
} from 'firebase/auth';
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
  sendPhoneOTP: (phone: string) => Promise<void>;
  verifyOTP: (code: string) => Promise<'new' | 'existing'>;
  signInWithGoogle: () => Promise<void>;
  completeProfile: (name: string) => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function joinedDateStr(): string {
  return new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

async function loadOrCreateFirestoreProfile(firebaseUser: FirebaseUser): Promise<User> {
  const uid = firebaseUser.uid;
  const ref = doc(db, 'users', uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return { id: uid, ...snap.data() } as User;
    }
    const profile: User = {
      id: uid,
      name: firebaseUser.displayName || '',
      phone: firebaseUser.phoneNumber || '',
      city: 'New Delhi',
      reportsCount: 0,
      joinedDate: joinedDateStr(),
    };
    await setDoc(ref, { ...profile, createdAt: serverTimestamp() });
    return profile;
  } catch {
    return {
      id: uid,
      name: firebaseUser.displayName || '',
      phone: firebaseUser.phoneNumber || '',
      city: 'New Delhi',
      reportsCount: 0,
      joinedDate: joinedDateStr(),
    };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const confirmationRef = useRef<ConfirmationResult | null>(null);
  const recaptchaRef = useRef<any>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const profile = await loadOrCreateFirestoreProfile(firebaseUser);
        setUser(profile);
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });
    return unsub;
  }, []);

  const sendPhoneOTP = async (phone: string): Promise<void> => {
    if (Platform.OS !== 'web') {
      Alert.alert(
        'Not Supported',
        'Phone OTP authentication is only available on the web version. Please use Google Sign-In or open the app in a browser.'
      );
      throw new Error('Phone OTP not supported in Expo Go');
    }

    const formatted = phone.startsWith('+') ? phone : `+91${phone.replace(/\s/g, '')}`;

    const { RecaptchaVerifier } = await import('firebase/auth');

    if (recaptchaRef.current) {
      try { recaptchaRef.current.clear(); } catch { }
      recaptchaRef.current = null;
    }

    recaptchaRef.current = new RecaptchaVerifier(auth, 'recaptcha-container', {
      size: 'invisible',
      callback: () => {},
      'expired-callback': () => {
        recaptchaRef.current = null;
      },
    });

    const confirmation = await signInWithPhoneNumber(auth, formatted, recaptchaRef.current);
    confirmationRef.current = confirmation;
  };

  const verifyOTP = async (code: string): Promise<'new' | 'existing'> => {
    if (!confirmationRef.current) {
      throw new Error('No OTP session found. Please request OTP again.');
    }
    const result = await confirmationRef.current.confirm(code);
    const firebaseUser = result.user;
    const ref = doc(db, 'users', firebaseUser.uid);
    try {
      const snap = await getDoc(ref);
      return snap.exists() && snap.data()?.name ? 'existing' : 'new';
    } catch {
      return 'new';
    }
  };

  const signInWithGoogle = async (): Promise<void> => {
    if (Platform.OS !== 'web') {
      Alert.alert(
        'Not Supported',
        'Google Sign-In is only available on the web version. Please open the app in a browser.'
      );
      throw new Error('Google Sign-In not supported in Expo Go without a development build');
    }
    const provider = new GoogleAuthProvider();
    provider.addScope('profile');
    provider.addScope('email');
    await signInWithPopup(auth, provider);
  };

  const completeProfile = async (name: string): Promise<void> => {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) throw new Error('Not authenticated');
    const uid = firebaseUser.uid;
    const ref = doc(db, 'users', uid);
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, { name, phone: firebaseUser.phoneNumber || snap.data().phone || '' });
      } else {
        const profile: User = {
          id: uid,
          name,
          phone: firebaseUser.phoneNumber || '',
          city: 'New Delhi',
          reportsCount: 0,
          joinedDate: joinedDateStr(),
        };
        await setDoc(ref, { ...profile, createdAt: serverTimestamp() });
      }
    } catch { }
    setUser(prev =>
      prev ? { ...prev, name, phone: firebaseUser.phoneNumber || prev.phone } : null
    );
  };

  const updateUser = async (updates: Partial<User>): Promise<void> => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
    try {
      const { id, ...rest } = updated;
      await updateDoc(doc(db, 'users', user.id), rest as Record<string, unknown>);
    } catch (e) {
      console.warn('Firestore updateUser failed:', e);
    }
  };

  const logout = async (): Promise<void> => {
    await signOut(auth);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      sendPhoneOTP,
      verifyOTP,
      signInWithGoogle,
      completeProfile,
      updateUser,
      logout,
    }),
    [user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
