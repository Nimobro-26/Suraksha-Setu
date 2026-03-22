import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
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

const SAMPLE_REPORTS: Omit<HazardReport, 'id'>[] = [
  {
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

function toISOString(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export function ReportsProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const [reports, setReports] = useState<HazardReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [seeded, setSeeded] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setReports([]);
      setIsLoading(false);
      return;
    }

    const col = collection(db, 'users', user.id, 'reports');
    const q = query(col, orderBy('createdAt', 'desc'));

    const unsub = onSnapshot(
      q,
      async snapshot => {
        if (snapshot.empty && !seeded) {
          setSeeded(true);
          for (const sample of SAMPLE_REPORTS) {
            await addDoc(col, {
              ...sample,
              createdAt: sample.createdAt,
              updatedAt: sample.updatedAt,
            });
          }
          return;
        }

        const loaded: HazardReport[] = snapshot.docs.map(d => ({
          id: d.id,
          hazardType: d.data().hazardType as HazardType,
          location: d.data().location ?? '',
          coordinates: d.data().coordinates ?? { lat: 0, lng: 0 },
          imageUri: d.data().imageUri,
          description: d.data().description ?? '',
          severity: d.data().severity ?? 'Medium',
          status: d.data().status ?? 'Under Review',
          createdAt: toISOString(d.data().createdAt),
          updatedAt: toISOString(d.data().updatedAt),
        }));

        setReports(loaded);
        setIsLoading(false);
      },
      err => {
        console.error('Firestore snapshot error:', err);
        setIsLoading(false);
      }
    );

    return unsub;
  }, [user?.id, authLoading]);

  const addReport = async (
    reportData: Omit<HazardReport, 'id' | 'status' | 'createdAt' | 'updatedAt'>
  ) => {
    if (!user) return;
    const col = collection(db, 'users', user.id, 'reports');
    await addDoc(col, {
      ...reportData,
      status: 'Under Review',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  };

  const deleteReport = async (id: string) => {
    if (!user) return;
    await deleteDoc(doc(db, 'users', user.id, 'reports', id));
  };

  const value = useMemo(
    () => ({ reports, isLoading, addReport, deleteReport }),
    [reports, isLoading, user?.id]
  );

  return <ReportsContext.Provider value={value}>{children}</ReportsContext.Provider>;
}

export function useReports() {
  const ctx = useContext(ReportsContext);
  if (!ctx) throw new Error('useReports must be used within ReportsProvider');
  return ctx;
}
