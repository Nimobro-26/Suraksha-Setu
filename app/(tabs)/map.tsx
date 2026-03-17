import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Line, Rect, G, Text as SvgText, Path } from 'react-native-svg';
import Colors, { riskColor } from '@/constants/colors';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const MAP_HEIGHT = 300;

const RISK_ZONES = [
  { id: 'z1', name: 'Connaught Place', x: 50, y: 38, score: 78, cause: 'High traffic density', type: 'High' as const, lat: 28.6315, lng: 77.2167 },
  { id: 'z2', name: 'ITO Junction', x: 70, y: 55, score: 45, cause: 'Construction zone', type: 'Medium' as const, lat: 28.6271, lng: 77.241 },
  { id: 'z3', name: 'Lajpat Nagar', x: 45, y: 72, score: 22, cause: 'Low incident rate', type: 'Low' as const, lat: 28.5677, lng: 77.2433 },
  { id: 'z4', name: 'NH-44 Highway', x: 80, y: 30, score: 91, cause: 'Multiple accidents reported', type: 'High' as const, lat: 28.706, lng: 77.1 },
  { id: 'z5', name: 'Rajpath', x: 30, y: 45, score: 34, cause: 'Low traffic', type: 'Low' as const, lat: 28.6124, lng: 77.2295 },
  { id: 'z6', name: 'Ring Road', x: 60, y: 20, score: 65, cause: 'Night accidents', type: 'Medium' as const, lat: 28.68, lng: 77.22 },
  { id: 'z7', name: 'Dwarka Sector', x: 15, y: 65, score: 88, cause: 'Poor road condition', type: 'High' as const, lat: 28.58, lng: 77.05 },
];

const ROAD_LINES = [
  { x1: 0, y1: 50, x2: 100, y2: 50 },
  { x1: 50, y1: 0, x2: 50, y2: 100 },
  { x1: 0, y1: 30, x2: 100, y2: 70 },
  { x1: 0, y1: 75, x2: 100, y2: 25 },
  { x1: 20, y1: 0, x2: 80, y2: 100 },
  { x1: 70, y1: 0, x2: 30, y2: 100 },
];

function MapView({
  selectedZone,
  onSelectZone,
}: {
  selectedZone: typeof RISK_ZONES[0] | null;
  onSelectZone: (zone: typeof RISK_ZONES[0] | null) => void;
}) {
  const svgWidth = SCREEN_WIDTH - 32;
  const svgHeight = MAP_HEIGHT;

  const pct = (v: number, max: number) => (v / 100) * max;

  const GRID_COLS = 9;
  const GRID_ROWS = 7;

  return (
    <View style={mapStyles.container}>
      <Svg width={svgWidth} height={svgHeight}>
        {/* Background */}
        <Rect x="0" y="0" width={svgWidth} height={svgHeight} fill="#DAEEF8" rx="16" />

        {/* Grid lines */}
        {[...Array(GRID_ROWS + 1)].map((_, i) => (
          <Line
            key={`hg${i}`}
            x1={0}
            y1={(svgHeight / GRID_ROWS) * i}
            x2={svgWidth}
            y2={(svgHeight / GRID_ROWS) * i}
            stroke="#B8DFF0"
            strokeWidth="1"
          />
        ))}
        {[...Array(GRID_COLS + 1)].map((_, i) => (
          <Line
            key={`vg${i}`}
            x1={(svgWidth / GRID_COLS) * i}
            y1={0}
            x2={(svgWidth / GRID_COLS) * i}
            y2={svgHeight}
            stroke="#B8DFF0"
            strokeWidth="1"
          />
        ))}

        {/* Roads — white base then dashed overlay */}
        {ROAD_LINES.map((road, i) => (
          <Line
            key={`rb${i}`}
            x1={pct(road.x1, svgWidth)}
            y1={pct(road.y1, svgHeight)}
            x2={pct(road.x2, svgWidth)}
            y2={pct(road.y2, svgHeight)}
            stroke="#FFFFFF"
            strokeWidth="10"
            strokeLinecap="round"
            opacity={0.85}
          />
        ))}
        {ROAD_LINES.map((road, i) => (
          <Line
            key={`rd${i}`}
            x1={pct(road.x1, svgWidth)}
            y1={pct(road.y1, svgHeight)}
            x2={pct(road.x2, svgWidth)}
            y2={pct(road.y2, svgHeight)}
            stroke="#B0C8DC"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="6 9"
            opacity={0.9}
          />
        ))}

        {/* Risk zone circles — outer glow → solid fill → white donut */}
        {RISK_ZONES.map(zone => {
          const cx = pct(zone.x, svgWidth);
          const cy = pct(zone.y, svgHeight);
          const color = riskColor(zone.score);
          const isSelected = selectedZone?.id === zone.id;
          const R = isSelected ? 26 : 20;

          return (
            <G
              key={zone.id}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onSelectZone(isSelected ? null : zone);
              }}
            >
              {/* Outer glow */}
              <Circle cx={cx} cy={cy} r={R + 12} fill={color} opacity={0.15} />
              {/* Selection ring */}
              {isSelected && (
                <Circle cx={cx} cy={cy} r={R + 7} fill="none" stroke={color} strokeWidth="2.5" opacity={0.5} />
              )}
              {/* Solid body */}
              <Circle cx={cx} cy={cy} r={R} fill={color} opacity={0.92} />
              {/* White donut hole */}
              <Circle cx={cx} cy={cy} r={R * 0.38} fill="white" opacity={0.95} />
            </G>
          );
        })}

        {/* Current location marker */}
        <Circle cx={pct(50, svgWidth)} cy={pct(50, svgHeight)} r={22} fill={Colors.primary} opacity={0.15} />
        <Circle cx={pct(50, svgWidth)} cy={pct(50, svgHeight)} r={13} fill={Colors.primary} opacity={0.9} />
        <Circle cx={pct(50, svgWidth)} cy={pct(50, svgHeight)} r={5} fill="white" />
      </Svg>

      {/* Legend */}
      <View style={mapStyles.legend}>
        {[
          { label: 'Low', color: Colors.riskLow },
          { label: 'Moderate', color: Colors.riskMedium },
          { label: 'High', color: Colors.riskHigh },
        ].map(l => (
          <View key={l.label} style={mapStyles.legendItem}>
            <View style={[mapStyles.legendDot, { backgroundColor: l.color }]} />
            <Text style={mapStyles.legendText}>{l.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const mapStyles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  legend: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 10,
    padding: 8,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: Colors.text,
  },
});

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const [selectedZone, setSelectedZone] = useState<typeof RISK_ZONES[0] | null>(null);
  const panelAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(panelAnim, {
      toValue: selectedZone ? 1 : 0,
      useNativeDriver: true,
      tension: 100,
      friction: 10,
    }).start();
  }, [selectedZone]);

  const panelY = panelAnim.interpolate({ inputRange: [0, 1], outputRange: [200, 0] });

  return (
    <View style={[styles.container, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 0) }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Risk Map</Text>
          <Text style={styles.subtitle}>New Delhi, India</Text>
        </View>
        <TouchableOpacity style={styles.refreshBtn} onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}>
          <Ionicons name="refresh" size={20} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0) + 90 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <MapView selectedZone={selectedZone} onSelectZone={setSelectedZone} />

        {/* Info Panel */}
        {selectedZone && (
          <Animated.View style={[styles.infoPanel, { transform: [{ translateY: panelY }] }]}>
            <View style={styles.infoPanelHeader}>
              <View style={[styles.riskBadge, { backgroundColor: riskColor(selectedZone.score) + '18' }]}>
                <View style={[styles.riskDot, { backgroundColor: riskColor(selectedZone.score) }]} />
                <Text style={[styles.riskBadgeText, { color: riskColor(selectedZone.score) }]}>
                  {selectedZone.type} Risk
                </Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedZone(null)} style={styles.closeBtn}>
                <Ionicons name="close" size={18} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.zoneName}>{selectedZone.name}</Text>
            <View style={styles.zoneDetails}>
              <View style={styles.zoneDetailItem}>
                <Text style={styles.zoneDetailLabel}>Risk Score</Text>
                <Text style={[styles.zoneDetailVal, { color: riskColor(selectedZone.score) }]}>
                  {selectedZone.score}/100
                </Text>
              </View>
              <View style={styles.zoneDetailDivider} />
              <View style={styles.zoneDetailItem}>
                <Text style={styles.zoneDetailLabel}>Main Cause</Text>
                <Text style={styles.zoneDetailVal}>{selectedZone.cause}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.safeRouteBtn} activeOpacity={0.85}>
              <LinearGradient
                colors={[Colors.success, '#15803D']}
                style={styles.safeRouteBtnGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Ionicons name="navigate" size={16} color={Colors.white} />
                <Text style={styles.safeRouteBtnText}>Get Safer Route</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        )}

        {/* Zone List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>All Risk Zones</Text>
          {RISK_ZONES.sort((a, b) => b.score - a.score).map(zone => (
            <TouchableOpacity
              key={zone.id}
              style={styles.zoneListItem}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSelectedZone(zone);
              }}
              activeOpacity={0.85}
            >
              <View style={[styles.zoneListIcon, { backgroundColor: riskColor(zone.score) + '18' }]}>
                <Ionicons
                  name={zone.type === 'High' ? 'warning' : zone.type === 'Medium' ? 'alert-circle' : 'checkmark-circle'}
                  size={20}
                  color={riskColor(zone.score)}
                />
              </View>
              <View style={styles.zoneListContent}>
                <Text style={styles.zoneListName}>{zone.name}</Text>
                <Text style={styles.zoneListCause}>{zone.cause}</Text>
              </View>
              <View style={styles.zoneListRight}>
                <Text style={[styles.zoneListScore, { color: riskColor(zone.score) }]}>
                  {zone.score}
                </Text>
                <Text style={styles.zoneListScoreLabel}>score</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  refreshBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
  content: {
    paddingHorizontal: 16,
    gap: 16,
  },
  infoPanel: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  infoPanelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  riskBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  riskDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  riskBadgeText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoneName: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  zoneDetails: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
  },
  zoneDetailItem: {
    flex: 1,
    gap: 2,
  },
  zoneDetailLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: Colors.textMuted,
  },
  zoneDetailVal: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
  },
  zoneDetailDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.border,
  },
  safeRouteBtn: {
    borderRadius: 10,
    overflow: 'hidden',
  },
  safeRouteBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
  },
  safeRouteBtnText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.white,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  zoneListItem: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  zoneListIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoneListContent: {
    flex: 1,
    gap: 3,
  },
  zoneListName: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
  },
  zoneListCause: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
  },
  zoneListRight: {
    alignItems: 'flex-end',
  },
  zoneListScore: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
  },
  zoneListScoreLabel: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
  },
});
