import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Line, Rect, Defs, RadialGradient, Stop, G } from 'react-native-svg';
import Colors from '@/constants/colors';
import * as Haptics from 'expo-haptics';

const { width: W, height: H } = Dimensions.get('window');

const RISK_ZONES = [
  { id: 'z1', name: 'Connaught Place', location: 'Outer Circle, Connaught Place', x: 38, y: 42, score: 78, cause: 'Poor Lighting & Sharp Turn Ahead', trend: '+12% from last month', trendDir: 'up' as const, type: 'High' as const },
  { id: 'z2', name: 'ITO Junction', location: 'ITO, Central Delhi', x: 62, y: 58, score: 45, cause: 'Construction Zone & Blind Spot', trend: '-4% from last month', trendDir: 'down' as const, type: 'Medium' as const },
  { id: 'z3', name: 'Lajpat Nagar', location: 'South Delhi', x: 48, y: 74, score: 22, cause: 'Low incident rate area', trend: 'Stable', trendDir: 'stable' as const, type: 'Low' as const },
  { id: 'z4', name: 'NH-44 Highway', location: 'North Delhi', x: 75, y: 28, score: 91, cause: 'Multiple accidents reported', trend: '+18% from last month', trendDir: 'up' as const, type: 'High' as const },
  { id: 'z5', name: 'Rajpath', location: 'Central Vista, New Delhi', x: 25, y: 50, score: 34, cause: 'Low traffic & well-lit', trend: '-2% from last month', trendDir: 'down' as const, type: 'Low' as const },
  { id: 'z6', name: 'Ring Road', location: 'West Delhi', x: 58, y: 22, score: 65, cause: 'Night-time accidents', trend: '+5% from last month', trendDir: 'up' as const, type: 'Medium' as const },
  { id: 'z7', name: 'Dwarka Sector 9', location: 'South-West Delhi', x: 15, y: 66, score: 88, cause: 'Poor road condition', trend: '+9% from last month', trendDir: 'up' as const, type: 'High' as const },
];

const DEFAULT_ZONE = RISK_ZONES[0];

function riskColor(score: number) {
  if (score >= 70) return '#ef4444';
  if (score >= 40) return '#f59e0b';
  return '#10b981';
}

function riskLabel(score: number) {
  if (score >= 70) return 'CRITICAL ZONE';
  if (score >= 40) return 'MODERATE ZONE';
  return 'SAFE ZONE';
}

function MapBackground({ selected, onSelect }: {
  selected: typeof RISK_ZONES[0];
  onSelect: (z: typeof RISK_ZONES[0]) => void;
}) {
  const mapW = W;
  const mapH = H;
  const pX = (p: number) => (p / 100) * mapW;
  const pY = (p: number) => (p / 100) * mapH;

  const COLS = Math.ceil(mapW / 40) + 1;
  const ROWS = Math.ceil(mapH / 40) + 1;

  return (
    <Svg width={mapW} height={mapH} style={StyleSheet.absoluteFill}>
      {/* Base bg */}
      <Rect x="0" y="0" width={mapW} height={mapH} fill="#e2e8f0" />

      {/* Grid */}
      {[...Array(ROWS)].map((_, i) => (
        <Line key={`h${i}`} x1={0} y1={i * 40} x2={mapW} y2={i * 40}
          stroke="#003366" strokeWidth="0.6" opacity={0.1} />
      ))}
      {[...Array(COLS)].map((_, i) => (
        <Line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={mapH}
          stroke="#003366" strokeWidth="0.6" opacity={0.1} />
      ))}

      {/* Heat map blobs — large blurry radial gradient circles */}
      <Defs>
        {RISK_ZONES.map(z => {
          const color = riskColor(z.score);
          return (
            <RadialGradient key={`rg${z.id}`} id={`rg${z.id}`}
              cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
              <Stop offset="0%" stopColor={color} stopOpacity={z.score >= 70 ? 0.45 : 0.3} />
              <Stop offset="60%" stopColor={color} stopOpacity={z.score >= 70 ? 0.15 : 0.1} />
              <Stop offset="100%" stopColor={color} stopOpacity={0} />
            </RadialGradient>
          );
        })}
      </Defs>

      {/* Render heat blobs */}
      {RISK_ZONES.map(z => {
        const r = z.score >= 70 ? 110 : z.score >= 40 ? 90 : 70;
        return (
          <Circle key={`blob${z.id}`}
            cx={pX(z.x)} cy={pY(z.y)} r={r}
            fill={`url(#rg${z.id})`} />
        );
      })}

      {/* Zone tap targets */}
      {RISK_ZONES.map(z => {
        const isSelected = selected.id === z.id;
        const color = riskColor(z.score);
        return (
          <G key={z.id} onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onSelect(z);
          }}>
            {isSelected && <Circle cx={pX(z.x)} cy={pY(z.y)} r={22} fill={color} opacity={0.25} />}
            <Circle cx={pX(z.x)} cy={pY(z.y)} r={14} fill={color} opacity={0.9} />
            <Circle cx={pX(z.x)} cy={pY(z.y)} r={5} fill="white" opacity={0.9} />
          </G>
        );
      })}

      {/* Current location dot */}
      <Circle cx={pX(38)} cy={pY(42)} r={20} fill="#003366" opacity={0.12} />
      <Circle cx={pX(38)} cy={pY(42)} r={10} fill="#003366" opacity={0.9} />
      <Circle cx={pX(38)} cy={pY(42)} r={4} fill="white" />
    </Svg>
  );
}

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState(DEFAULT_ZONE);
  const topPad = insets.top + (Platform.OS === 'web' ? 67 : 0);

  const color = riskColor(selected.score);

  return (
    <View style={styles.root}>
      {/* Full-screen map */}
      <MapBackground selected={selected} onSelect={setSelected} />

      {/* ── Top overlay ── */}
      <View style={[styles.topOverlay, { paddingTop: topPad }]}>
        {/* Header card */}
        <View style={styles.headerCard}>
          <View style={styles.headerLeft}>
            <Ionicons name="menu" size={22} color={Colors.primary} />
            <Text style={styles.headerTitle}>SurakshaSetu</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="layers-outline" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search bar */}
        <View style={styles.searchCard}>
          <Ionicons name="search-outline" size={18} color={Colors.textMuted} />
          <Text style={styles.searchText} numberOfLines={1}>
            {selected.location}
          </Text>
          <Ionicons name="mic-outline" size={18} color={Colors.textMuted} />
        </View>
      </View>

      {/* ── Floating location button ── */}
      <TouchableOpacity
        style={[styles.locBtn, { top: topPad + 130 }]}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setSelected(DEFAULT_ZONE);
        }}
      >
        <Ionicons name="locate" size={20} color={Colors.textSecondary} />
      </TouchableOpacity>

      {/* ── Risk legend ── */}
      <View style={[styles.legend, {
        bottom: (Platform.OS === 'web' ? 34 : insets.bottom) + 270,
      }]}>
        {[
          { label: 'High Risk', color: '#ef4444' },
          { label: 'Moderate', color: '#f59e0b' },
          { label: 'Safe', color: '#10b981' },
        ].map(l => (
          <View key={l.label} style={styles.legendRow}>
            <View style={[styles.legendDot, { backgroundColor: l.color }]} />
            <Text style={styles.legendLabel}>{l.label}</Text>
          </View>
        ))}
      </View>

      {/* ── Bottom panel ── */}
      <View style={[styles.panel, {
        paddingBottom: (Platform.OS === 'web' ? 34 : insets.bottom) + 16,
      }]}>
        {/* Drag handle */}
        <View style={styles.handle} />

        {/* Panel header */}
        <View style={styles.panelHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.panelTitle}>Current Location Analysis</Text>
            <Text style={styles.panelSub}>{selected.location}</Text>
          </View>
          <View style={styles.liveAlert}>
            <Text style={styles.liveAlertText}>LIVE{'\n'}ALERT</Text>
          </View>
        </View>

        {/* Score + Trend */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>RISK SCORE</Text>
            <View style={styles.scoreRow}>
              <Text style={[styles.scoreBig, { color }]}>{selected.score}</Text>
              <Text style={[styles.scoreOf, { color }]}>/100</Text>
            </View>
            <Text style={[styles.zoneBadgeText, { color }]}>{riskLabel(selected.score)}</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statLabel}>TREND</Text>
            <View style={styles.trendRow}>
              <Ionicons
                name={selected.trendDir === 'up' ? 'trending-up' : selected.trendDir === 'down' ? 'trending-down' : 'remove'}
                size={26}
                color={selected.trendDir === 'up' ? '#ef4444' : selected.trendDir === 'down' ? '#10b981' : '#94a3b8'}
              />
              <Text style={[styles.trendText, {
                color: selected.trendDir === 'up' ? '#ef4444' : selected.trendDir === 'down' ? '#10b981' : '#94a3b8',
              }]}>
                {selected.trendDir === 'up' ? 'Rising' : selected.trendDir === 'down' ? 'Falling' : 'Stable'}
              </Text>
            </View>
            <Text style={styles.trendSub}>{selected.trend}</Text>
          </View>
        </View>

        {/* Cause */}
        <View style={styles.causeCard}>
          <View style={styles.causeIcon}>
            <Ionicons name="warning-outline" size={18} color={Colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.causeLabel}>MAIN CAUSES</Text>
            <Text style={styles.causeText}>{selected.cause}</Text>
          </View>
        </View>

        {/* CTA */}
        <TouchableOpacity
          style={styles.ctaBtn}
          activeOpacity={0.9}
          onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}
        >
          <Text style={styles.ctaText}>Get Safer Route</Text>
          <Ionicons name="car-outline" size={20} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#e2e8f0',
  },
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 14,
    gap: 10,
    zIndex: 20,
  },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.93)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
    color: Colors.primary,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  searchText: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: Colors.text,
  },
  locBtn: {
    position: 'absolute',
    right: 14,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 20,
  },
  legend: {
    position: 'absolute',
    left: 14,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    zIndex: 20,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  panel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 12,
    zIndex: 30,
    gap: 14,
  },
  handle: {
    width: 48,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#e2e8f0',
    alignSelf: 'center',
    marginBottom: 4,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  panelTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
    lineHeight: 24,
  },
  panelSub: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  liveAlert: {
    backgroundColor: 'rgba(239,68,68,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.2)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: 'center',
  },
  liveAlertText: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    color: '#ef4444',
    textAlign: 'center',
    lineHeight: 14,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    gap: 2,
  },
  statLabel: {
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    color: Colors.textMuted,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 1,
  },
  scoreBig: {
    fontSize: 34,
    fontFamily: 'Inter_700Bold',
    lineHeight: 38,
  },
  scoreOf: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  zoneBadgeText: {
    fontSize: 9,
    fontFamily: 'Inter_700Bold',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  trendText: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  trendSub: {
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
    color: Colors.textMuted,
    marginTop: 4,
  },
  causeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(0,51,102,0.05)',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(0,51,102,0.08)',
  },
  causeIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(0,51,102,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  causeLabel: {
    fontSize: 9,
    fontFamily: 'Inter_700Bold',
    color: Colors.primary,
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  causeText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.text,
    lineHeight: 20,
  },
  ctaBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
  },
  ctaText: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    color: Colors.white,
  },
});
