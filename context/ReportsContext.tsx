import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  getDocs,
  setDoc,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';

export type HazardType =
  | 'Pothole'
  | 'Broken Streetlight'
  | 'Waterlogging'
  | 'Dangerous Curve'
  | 'Road Damage'
  | 'Debris';
export type ReportStatus = 'Under Review' | 'Verified' | 'Action Initiated' | 'Resolved';

export interface HazardReport {
  id: string;
  hazardType: HazardType;
  location: string;
  coordinates: { lat: number; lng: number };
  imageUri?: string;
  description: string;
  severity: 'Low' | 'Medium' | 'High';
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
}

interface ReportsContextValue {
  reports: HazardReport[];
  isLoading: boolean;
  addReport: (report: Omit<HazardReport, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  deleteReport: (id: string) => Promise<void>;
}

const ReportsContext = createContext<ReportsContextValue | null>(null);
const STORAGE_KEY = 'suraksha_reports';

const SAMPLE_REPORTS: HazardReport[] = [
  {
    id: 'r001',
    hazardType: 'Pothole',
    location: 'Connaught Place, New Delhi',
    coordinates: { lat: 28.6315, lng: 77.2167 },
    description: 'Large pothole near the roundabout causing accidents.',
    severity: 'High',
    status: 'Verified',
    createdAt: '2026-02-28T10:30:00Z',
    updatedAt: '2026-03-01T09:00:00Z',
  },
  {
    id: 'r002',
    hazardType: 'Broken Streetlight',
    location: 'Lajpat Nagar, New Delhi',
    coordinates: { lat: 28.5677, lng: 77.2433 },
    description: 'Three consecutive streetlights not working at night.',
    severity: 'Medium',
    status: 'Action Initiated',
    createdAt: '2026-02-25T20:15:00Z',
    updatedAt: '2026-02-27T14:00:00Z',
  },
  {
    id: 'r003',
    hazardType: 'Waterlogging',
    location: 'ITO, New Delhi',
    coordinates: { lat: 28.6271, lng: 77.241 },
    description: 'Severe waterlogging during rain affecting traffic.',
    severity: 'High',
    status: 'Under Review',
    createdAt: '2026-03-01T08:00:00Z',
    updatedAt: '2026-03-01T08:00:00Z',
  },
];

function toISO(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function parseDoc(d: any): HazardReport {
  return {
    id: d.id,
    hazardType: d.data().hazardType,
    location: d.data().location ?? '',
    coordinates: d.data().coordinates ?? { lat: 0, lng: 0 },
    imageUri: d.data().imageUri,
    description: d.data().description ?? '',
    severity: d.data().severity ?? 'Medium',
    status: d.data().status ?? 'Under Review',
    createdAt: toISO(d.data().createdAt),
    updatedAt: toISO(d.data().updatedAt),
  };
}

export function ReportsProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const [reports, setReports] = useState<HazardReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [firestoreAvailable, setFirestoreAvailable] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    loadReports();
  }, [user?.id, authLoading]);

  const loadReports = async () => {
    setIsLoading(true);
    try {
      const cached = await AsyncStorage.getItem(STORAGE_KEY);
      if (cached) {
        setReports(JSON.parse(cached));
      } else {
        setReports(SAMPLE_REPORTS);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_REPORTS));
      }
    } catch {
      setReports(SAMPLE_REPORTS);
    } finally {
      setIsLoading(false);
    }

    if (user?.id && firestoreAvailable) {
      tryFirestoreSync(user.id);
    }
  };

  const tryFirestoreSync = (uid: string) => {
    const col = collection(db, 'users', uid, 'reports');
    const q = query(col, orderBy('createdAt', 'desc'));

    const unsub = onSnapshot(
      q,
      async snapshot => {
        setFirestoreAvailable(true);
        if (snapshot.empty) {
          const local = await AsyncStorage.getItem(STORAGE_KEY);
          const localReports: HazardReport[] = local ? JSON.parse(local) : SAMPLE_REPORTS;
          for (const r of localReports) {
            const { id, ...data } = r;
            await setDoc(doc(col, id), {
              ...data,
              createdAt: r.createdAt,
              updatedAt: r.updatedAt,
            });
          }
          return;
        }
        const loaded = snapshot.docs.map(parseDoc);
        setReports(loaded);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(loaded));
      },
      err => {
        if (err.code === 'permission-denied') {
          setFirestoreAvailable(false);
        }
      }
    );

    return unsub;
  };

  const addReport = async (
    reportData: Omit<HazardReport, 'id' | 'status' | 'createdAt' | 'updatedAt'>
  ) => {
    const newReport: HazardReport = {
      ...reportData,
      id: 'r' + Date.now().toString(36),
      status: 'Under Review',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updated = [newReport, ...reports];
    setReports(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    if (user?.id && firestoreAvailable) {
      try {
        const col = collection(db, 'users', user.id, 'reports');
        const { id, ...data } = newReport;
        await setDoc(doc(col, id), {
          ...data,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch {
      }
    }
  };

  const deleteReport = async (id: string) => {
    const updated = reports.filter(r => r.id !== id);
    setReports(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    if (user?.id && firestoreAvailable) {
      try {
        await deleteDoc(doc(db, 'users', user.id, 'reports', id));
      } catch {
      }
    }
  };

  const value = useMemo(
    () => ({ reports, isLoading, addReport, deleteReport }),
    [reports, isLoading]
  );

  return <ReportsContext.Provider value={value}>{children}</ReportsContext.Provider>;
}

export function useReports() {
  const ctx = useContext(ReportsContext);
  if (!ctx) throw new Error('useReports must be used within ReportsProvider');
  return ctx;
}
