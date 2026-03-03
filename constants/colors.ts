const Colors = {
  primary: '#003366',
  primaryLight: '#1B4F8A',
  primaryDark: '#001F3F',
  accent: '#0EA5E9',
  accentLight: '#BAE6FD',

  danger: '#DC2626',
  dangerLight: '#FEE2E2',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  success: '#16A34A',
  successLight: '#DCFCE7',

  background: '#F5F7FA',
  card: '#FFFFFF',
  border: '#E2E8F0',

  text: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',

  white: '#FFFFFF',
  black: '#000000',

  riskLow: '#16A34A',
  riskMedium: '#F59E0B',
  riskHigh: '#DC2626',
};

export default Colors;

export const riskColor = (score: number): string => {
  if (score < 35) return Colors.riskLow;
  if (score < 70) return Colors.riskMedium;
  return Colors.riskHigh;
};

export const riskLabel = (score: number): string => {
  if (score < 35) return 'Safe';
  if (score < 70) return 'Moderate';
  return 'High Risk';
};
