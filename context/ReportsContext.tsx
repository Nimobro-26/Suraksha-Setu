import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type HazardType = 'Pothole' | 'Broken Streetlight' | 'Waterlogging' | 'Dangerous Curve' | 'Road Damage' | 'Debris';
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
    coordinates: { lat: 28.6271, lng: 77.2410 },
    description: 'Severe waterlogging during rain affecting traffic.',
    severity: 'High',
    status: 'Under Review',
    createdAt: '2026-03-01T08:00:00Z',
    updatedAt: '2026-03-01T08:00:00Z',
  },
];

export function ReportsProvider({ children }: { children: ReactNode }) {
  const [reports, setReports] = useState<HazardReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      const stored = await AsyncStorage.getItem('suraksha_reports');
      if (stored) {
        setReports(JSON.parse(stored));
      } else {
        setReports(SAMPLE_REPORTS);
        await AsyncStorage.setItem('suraksha_reports', JSON.stringify(SAMPLE_REPORTS));
      }
    } catch (e) {
      setReports(SAMPLE_REPORTS);
    } finally {
      setIsLoading(false);
    }
  };

  const addReport = async (reportData: Omit<HazardReport, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => {
    const newReport: HazardReport = {
      ...reportData,
      id: `r${Date.now()}`,
      status: 'Under Review',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = [newReport, ...reports];
    setReports(updated);
    await AsyncStorage.setItem('suraksha_reports', JSON.stringify(updated));
  };

  const deleteReport = async (id: string) => {
    const updated = reports.filter(r => r.id !== id);
    setReports(updated);
    await AsyncStorage.setItem('suraksha_reports', JSON.stringify(updated));
  };

  const value = useMemo(() => ({
    reports,
    isLoading,
    addReport,
    deleteReport,
  }), [reports, isLoading]);

  return <ReportsContext.Provider value={value}>{children}</ReportsContext.Provider>;
}

export function useReports() {
  const ctx = useContext(ReportsContext);
  if (!ctx) throw new Error('useReports must be used within ReportsProvider');
  return ctx;
}
