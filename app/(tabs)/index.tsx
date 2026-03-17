import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Platform,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Colors, { riskColor, riskLabel } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { useReports } from '@/context/ReportsContext';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

const MOCK_ALERTS = [
  {
    id: 'a1',
    title: 'Road Work - Mick',
    description: 'Florada Center Garden No Ring from florada center right was',
    severity: 'High' as const,
    distance: '280 ft',
    time: '2m ago',
  },
  {
    id: 'a2',
    title: 'Minor Accident',
    description: 'Nicole Center Garden No Ring florada center right ahead',
    severity: 'Medium' as const,
    distance: '0.4 mi',
    time: '8m ago',
  },
];

const QUICK_ACTIONS = [
  {
    id: 'report',
    label: 'Report Hazard',
    icon: 'warning' as const,
    color: Colors.danger,
    bg: Colors.dangerLight,
    route: '/(tabs)/report' as const,
  },
  {
    id: 'map',
    label: 'View Risk Map',
    icon: 'map' as const,
    color: Colors.primary,
    bg: Colors.accentLight,
    route: '/(tabs)/map' as const,
  },
  {
    id: 'emergency',
    label: 'Emergency Corridor',
    icon: 'alert-circle' as const,
    color: '#DC2626',
    bg: '#FEE2E2',
    route: '/emergency' as const,
  },
  {
    id: 'insights',
    label: 'Safety Insights',
    icon: 'bar-chart' as const,
    color: Colors.success,
    bg: Colors.successLight,
    route: '/insights' as const,
  },
];

function RiskGauge({ score }: { score: number }) {
  const arcAnim = useRef(new Animated.Value(0)).current;
  const color = riskColor(score);

  useEffect(() => {
    Animated.timing(arcAnim, {
      toValue: score,
      duration: 1200,
      useNativeDriver: false,
    }).start();
  }, [score]);

  return (
    <View style={gaugeStyles.container}>
      <View style={gaugeStyles.gaugeWrapper}>
        <View style={[gaugeStyles.track, { borderColor: Colors.border }]} />
        <View style={[gaugeStyles.fill, { borderColor: color, borderTopWidth: 8, transform: [{ rotate: `${(score / 100) * 180 - 90}deg` }] }]} />
        <View style={gaugeStyles.center}>
          <Text style={[gaugeStyles.score, { color }]}>{score}</Text>
          <Text style={gaugeStyles.unit}>/ 100</Text>
        </View>
      </View>
      <View style={[gaugeStyles.badge, { backgroundColor: color + '18' }]}>
        <View style={[gaugeStyles.dot, { backgroundColor: color }]} />
        <Text style={[gaugeStyles.riskLabel, { color }]}>{riskLabel(score)}</Text>
      </View>
    </View>
  );
}

const gaugeStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 12,
  },
  gaugeWrapper: {
    width: 120,
    height: 70,
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  track: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 8,
    top: 0,
    borderColor: Colors.border,
  },
  fill: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    top: 0,
    borderBottomWidth: 0,
    borderLeftWidth: 0,
    borderRightWidth: 0,
  },
  center: {
    alignItems: 'center',
    marginBottom: 4,
  },
  score: {
    fontSize: 32,
    fontFamily: 'Inter_700Bold',
    lineHeight: 36,
  },
  unit: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: Colors.textSecondary,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  riskLabel: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
});

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { reports } = useReports();
  const [location, setLocation] = useState('Detecting location...');
  const [riskScore] = useState(62);
  const [refreshing, setRefreshing] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
    fetchLocation();
  }, []);

  const fetchLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        const geo = await Location.reverseGeocodeAsync(loc.coords);
        if (geo[0]) {
          setLocation(`${geo[0].district || geo[0].city || 'Your area'}, ${geo[0].region || 'India'}`);
        }
      } else {
        setLocation('New Delhi, India');
      }
    } catch {
      setLocation('New Delhi, India');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchLocation();
    setRefreshing(false);
  };

  const sevColor = (s: 'High' | 'Medium' | 'Low') =>
    s === 'High' ? Colors.danger : s === 'Medium' ? Colors.warning : Colors.success;

  const pendingReports = reports.filter(r => r.status === 'Under Review').length;

  return (
    <Animated.View style={[{ flex: 1, opacity: fadeAnim }]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 0),
            paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0) + 90,
          },
        ]}
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              Hello, {user?.name?.split(' ')[0] || 'Citizen'}
            </Text>
            <View style={styles.locationRow}>
              <Ionicons name="location" size={13} color={Colors.accent} />
              <Text style={styles.locationText} numberOfLines={1}>{location}</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.notifBtn}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push('/notifications');
            }}
          >
            {pendingReports > 0 && (
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>{pendingReports}</Text>
              </View>
            )}
            <Ionicons name="notifications-outline" size={22} color={Colors.text} />
          </TouchableOpacity>
        </View>

        {/* Risk Score Card */}
        <LinearGradient
          colors={[Colors.primary, Colors.primaryLight]}
          style={styles.riskCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.riskCardLeft}>
            <Text style={styles.riskCardTitle}>Current Risk Score</Text>
            <Text style={styles.riskCardSub}>Based on your location</Text>
            <View style={styles.riskStats}>
              <View style={styles.riskStat}>
                <Text style={styles.riskStatVal}>78</Text>
                <Text style={styles.riskStatLabel}>Reports nearby</Text>
              </View>
              <View style={styles.riskStatDivider} />
              <View style={styles.riskStat}>
                <View style={styles.trendRow}>
                  <Ionicons name="trending-up" size={14} color={Colors.warning} />
                  <Text style={[styles.riskStatVal, { color: Colors.warning }]}>Rising</Text>
                </View>
                <Text style={styles.riskStatLabel}>Weekly trend</Text>
              </View>
            </View>
          </View>
          <View style={styles.riskCardRight}>
            <RiskGauge score={riskScore} />
          </View>
        </LinearGradient>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {QUICK_ACTIONS.map(action => (
              <TouchableOpacity
                key={action.id}
                style={[styles.actionCard, { width: CARD_WIDTH }]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push(action.route as any);
                }}
                activeOpacity={0.85}
              >
                <View style={[styles.actionIcon, { backgroundColor: action.bg }]}>
                  <Ionicons name={action.icon} size={22} color={action.color} />
                </View>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Active Alerts */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Active Alerts Nearby</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/map' as any)}>
              <Text style={styles.seeAll}>View All</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.alertsList}>
            {MOCK_ALERTS.map(alert => (
              <View key={alert.id} style={styles.alertCard}>
                <View style={[styles.alertSeverityBar, { backgroundColor: sevColor(alert.severity) }]} />
                <View style={styles.alertContent}>
                  <View style={styles.alertHeader}>
                    <Text style={styles.alertTitle}>{alert.title}</Text>
                    <View style={[styles.sevBadge, { backgroundColor: sevColor(alert.severity) + '18' }]}>
                      <Text style={[styles.sevText, { color: sevColor(alert.severity) }]}>
                        {alert.severity}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.alertDesc} numberOfLines={2}>{alert.description}</Text>
                  <View style={styles.alertMeta}>
                    <View style={styles.alertMetaItem}>
                      <Ionicons name="navigate-outline" size={12} color={Colors.textMuted} />
                      <Text style={styles.alertMetaText}>{alert.distance}</Text>
                    </View>
                    <View style={styles.alertMetaItem}>
                      <Ionicons name="time-outline" size={12} color={Colors.textMuted} />
                      <Text style={styles.alertMetaText}>{alert.time}</Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Nearby Risk Zones */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nearby Risk Zones</Text>
          <TouchableOpacity
            style={styles.riskZoneCard}
            onPress={() => router.push('/(tabs)/map' as any)}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={['#DC2626', '#EF4444']}
              style={styles.riskZoneGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.riskZoneLeft}>
                <View style={styles.riskZoneBadge}>
                  <Text style={styles.riskZoneBadgeText}>HIGH RISK ZONE</Text>
                </View>
                <Text style={styles.riskZoneName}>National Highway NH-44</Text>
                <Text style={styles.riskZoneDesc}>3.2 km stretch · Active for 8 hours</Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color="rgba(255,255,255,0.7)" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: 20,
    gap: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  greeting: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  locationText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    maxWidth: 220,
  },
  notifBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
  notifBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  notifBadgeText: {
    fontSize: 9,
    fontFamily: 'Inter_700Bold',
    color: Colors.white,
  },
  riskCard: {
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  riskCardLeft: {
    flex: 1,
    gap: 6,
  },
  riskCardTitle: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: 'rgba(255,255,255,0.85)',
  },
  riskCardSub: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.6)',
  },
  riskStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  riskStat: {
    gap: 2,
  },
  riskStatVal: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: Colors.white,
  },
  riskStatLabel: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.6)',
  },
  riskStatDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  riskCardRight: {
    marginLeft: 12,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  seeAll: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.primary,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  actionCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
    lineHeight: 18,
  },
  alertsList: {
    gap: 10,
  },
  alertCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    flexDirection: 'row',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 1,
  },
  alertSeverityBar: {
    width: 4,
  },
  alertContent: {
    flex: 1,
    padding: 12,
    gap: 6,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  alertTitle: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
    flex: 1,
  },
  sevBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  sevText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  alertDesc: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  alertMeta: {
    flexDirection: 'row',
    gap: 12,
  },
  alertMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  alertMetaText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
  },
  riskZoneCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  riskZoneGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
  },
  riskZoneLeft: {
    gap: 4,
  },
  riskZoneBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  riskZoneBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    color: Colors.white,
    letterSpacing: 1,
  },
  riskZoneName: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: Colors.white,
  },
  riskZoneDesc: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.75)',
  },
});
