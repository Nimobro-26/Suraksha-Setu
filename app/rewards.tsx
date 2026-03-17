import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '@/constants/colors';
import { useReports } from '@/context/ReportsContext';

const BADGES = [
  { id: 'b1', name: 'First Report', desc: 'Submitted your first hazard report', icon: 'flag' as const, color: Colors.accent, earned: true },
  { id: 'b2', name: 'Road Guardian', desc: 'Filed 5 or more reports', icon: 'shield-checkmark' as const, color: Colors.primary, earned: true },
  { id: 'b3', name: 'Verified Contributor', desc: 'Had a report verified by authorities', icon: 'checkmark-circle' as const, color: Colors.success, earned: true },
  { id: 'b4', name: 'Safety Champion', desc: 'Filed 20 or more reports', icon: 'trophy' as const, color: Colors.warning, earned: false },
  { id: 'b5', name: 'Night Watcher', desc: 'Reported a hazard after 10 PM', icon: 'moon' as const, color: '#6366F1', earned: false },
  { id: 'b6', name: 'Highway Hero', desc: 'Reported on a national highway', icon: 'car' as const, color: Colors.danger, earned: false },
];

const POINT_HISTORY = [
  { id: 'p1', desc: 'Hazard report verified', points: +50, date: '1 Mar 2026', icon: 'checkmark-circle' as const, color: Colors.success },
  { id: 'p2', desc: 'Report submitted', points: +20, date: '28 Feb 2026', icon: 'add-circle' as const, color: Colors.primary },
  { id: 'p3', desc: 'Report resolved by authority', points: +80, date: '25 Feb 2026', icon: 'star' as const, color: Colors.warning },
  { id: 'p4', desc: 'Report submitted', points: +20, date: '20 Feb 2026', icon: 'add-circle' as const, color: Colors.primary },
];

export default function RewardsScreen() {
  const insets = useSafeAreaInsets();
  const { reports } = useReports();
  const totalPoints = 847;
  const earnedBadges = BADGES.filter(b => b.earned).length;

  return (
    <View style={[styles.container, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 0) }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>My Rewards</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0) + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Points Card */}
        <LinearGradient colors={[Colors.primaryDark, Colors.primary]} style={styles.pointsCard}>
          <View style={styles.pointsTop}>
            <View>
              <Text style={styles.pointsLabel}>Total Citizen Points</Text>
              <Text style={styles.pointsValue}>{totalPoints}</Text>
            </View>
            <View style={styles.rankBadge}>
              <Ionicons name="trophy" size={20} color={Colors.warning} />
              <Text style={styles.rankText}>Rank A+</Text>
            </View>
          </View>
          <View style={styles.pointsStats}>
            <View style={styles.pointsStat}>
              <Text style={styles.pointsStatVal}>{reports.length}</Text>
              <Text style={styles.pointsStatLabel}>Reports Filed</Text>
            </View>
            <View style={styles.pointsStatDivider} />
            <View style={styles.pointsStat}>
              <Text style={styles.pointsStatVal}>{earnedBadges}</Text>
              <Text style={styles.pointsStatLabel}>Badges Earned</Text>
            </View>
            <View style={styles.pointsStatDivider} />
            <View style={styles.pointsStat}>
              <Text style={styles.pointsStatVal}>Top 5%</Text>
              <Text style={styles.pointsStatLabel}>City Rank</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Next reward progress */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Ionicons name="gift-outline" size={18} color={Colors.primary} />
            <Text style={styles.progressTitle}>Next Reward: ₹500 Amazon Voucher</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${(totalPoints / 1000) * 100}%` }]} />
          </View>
          <View style={styles.progressFooter}>
            <Text style={styles.progressCurrent}>{totalPoints} pts</Text>
            <Text style={styles.progressTarget}>{1000 - totalPoints} pts to go</Text>
          </View>
        </View>

        {/* Badges */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Badges</Text>
          <View style={styles.badgesGrid}>
            {BADGES.map(badge => (
              <View key={badge.id} style={[styles.badgeCard, !badge.earned && styles.badgeCardLocked]}>
                <View style={[styles.badgeIcon, { backgroundColor: badge.earned ? badge.color + '18' : Colors.border }]}>
                  <Ionicons
                    name={badge.icon}
                    size={26}
                    color={badge.earned ? badge.color : Colors.textMuted}
                  />
                  {!badge.earned && (
                    <View style={styles.badgeLock}>
                      <Ionicons name="lock-closed" size={10} color={Colors.white} />
                    </View>
                  )}
                </View>
                <Text style={[styles.badgeName, !badge.earned && styles.badgeNameLocked]}>
                  {badge.name}
                </Text>
                <Text style={styles.badgeDesc} numberOfLines={2}>{badge.desc}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Point History */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Points History</Text>
          <View style={styles.historyCard}>
            {POINT_HISTORY.map((item, i) => (
              <View key={item.id} style={[styles.historyRow, i < POINT_HISTORY.length - 1 && styles.historyBorder]}>
                <View style={[styles.historyIcon, { backgroundColor: item.color + '18' }]}>
                  <Ionicons name={item.icon} size={18} color={item.color} />
                </View>
                <View style={styles.historyContent}>
                  <Text style={styles.historyDesc}>{item.desc}</Text>
                  <Text style={styles.historyDate}>{item.date}</Text>
                </View>
                <Text style={[styles.historyPoints, { color: Colors.success }]}>
                  +{item.points}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  backBtn: {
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
  title: { flex: 1, fontSize: 18, fontFamily: 'Inter_700Bold', color: Colors.text, marginLeft: 12 },
  content: { paddingHorizontal: 20, gap: 16 },
  pointsCard: {
    borderRadius: 20,
    padding: 20,
    gap: 16,
  },
  pointsTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  pointsLabel: { fontSize: 13, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.7)' },
  pointsValue: { fontSize: 44, fontFamily: 'Inter_700Bold', color: Colors.white, lineHeight: 50 },
  rankBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  rankText: { fontSize: 14, fontFamily: 'Inter_700Bold', color: Colors.white },
  pointsStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12,
    padding: 12,
  },
  pointsStat: { flex: 1, alignItems: 'center', gap: 2 },
  pointsStatVal: { fontSize: 18, fontFamily: 'Inter_700Bold', color: Colors.white },
  pointsStatLabel: { fontSize: 10, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.65)' },
  pointsStatDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.2)' },
  progressCard: {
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
  progressHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  progressTitle: { flex: 1, fontSize: 14, fontFamily: 'Inter_600SemiBold', color: Colors.text },
  progressTrack: {
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 4 },
  progressFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  progressCurrent: { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: Colors.primary },
  progressTarget: { fontSize: 12, fontFamily: 'Inter_400Regular', color: Colors.textMuted },
  section: { gap: 12 },
  sectionTitle: { fontSize: 16, fontFamily: 'Inter_700Bold', color: Colors.text },
  badgesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  badgeCard: {
    width: '47%',
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 1,
  },
  badgeCardLocked: { opacity: 0.6 },
  badgeIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badgeLock: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeName: { fontSize: 13, fontFamily: 'Inter_700Bold', color: Colors.text, textAlign: 'center' },
  badgeNameLocked: { color: Colors.textMuted },
  badgeDesc: { fontSize: 11, fontFamily: 'Inter_400Regular', color: Colors.textSecondary, textAlign: 'center', lineHeight: 15 },
  historyCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  historyRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  historyBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  historyIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  historyContent: { flex: 1, gap: 2 },
  historyDesc: { fontSize: 14, fontFamily: 'Inter_500Medium', color: Colors.text },
  historyDate: { fontSize: 12, fontFamily: 'Inter_400Regular', color: Colors.textMuted },
  historyPoints: { fontSize: 16, fontFamily: 'Inter_700Bold' },
});
