import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '@/constants/colors';
import { useReports, HazardReport, ReportStatus } from '@/context/ReportsContext';
import * as Haptics from 'expo-haptics';

const STATUS_CONFIG: Record<ReportStatus, { color: string; icon: keyof typeof Ionicons.glyphMap; bg: string }> = {
  'Under Review': { color: Colors.warning, icon: 'time', bg: Colors.warningLight },
  'Verified': { color: Colors.primary, icon: 'checkmark-circle', bg: Colors.accentLight },
  'Action Initiated': { color: Colors.accent, icon: 'construct', bg: '#E0F2FE' },
  'Resolved': { color: Colors.success, icon: 'checkmark-done-circle', bg: Colors.successLight },
};

const FILTER_OPTIONS: (ReportStatus | 'All')[] = ['All', 'Under Review', 'Verified', 'Action Initiated', 'Resolved'];

const HAZARD_ICON: Record<string, keyof typeof Ionicons.glyphMap> = {
  Pothole: 'ellipse-outline',
  Waterlogging: 'water-outline',
  'Broken Streetlight': 'flashlight-outline',
  'Road Crack': 'git-branch-outline',
  Debris: 'cube-outline',
  'Missing Signage': 'warning-outline',
  'Damaged Guardrail': 'shield-outline',
};

const HAZARD_BG: Record<string, string[]> = {
  Pothole: ['#7F1D1D', '#B91C1C'],
  Waterlogging: ['#0C4A6E', '#0369A1'],
  'Broken Streetlight': ['#713F12', '#A16207'],
  'Road Crack': ['#1C1917', '#44403C'],
  Debris: ['#064E3B', '#065F46'],
  'Missing Signage': ['#312E81', '#4338CA'],
  'Damaged Guardrail': ['#4A1D96', '#6D28D9'],
};

function ReportCard({ report, onDelete }: { report: HazardReport; onDelete: () => void }) {
  const status = STATUS_CONFIG[report.status];
  const date = new Date(report.createdAt);
  const formatted = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const bgColors = HAZARD_BG[report.hazardType] ?? ['#1E3A5F', '#003366'];
  const hazardIcon = HAZARD_ICON[report.hazardType] ?? 'alert-circle-outline';

  const sevColor = report.severity === 'High' ? Colors.danger
    : report.severity === 'Medium' ? Colors.warning : Colors.success;
  const sevBg = report.severity === 'High' ? Colors.dangerLight
    : report.severity === 'Medium' ? Colors.warningLight : Colors.successLight;

  return (
    <View style={cardStyles.container}>
      {/* Image / Placeholder */}
      {report.imageUri ? (
        <Image source={{ uri: report.imageUri }} style={cardStyles.image} />
      ) : (
        <LinearGradient colors={bgColors as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={cardStyles.imagePlaceholder}>
          <View style={cardStyles.placeholderIconWrap}>
            <Ionicons name={hazardIcon} size={30} color="rgba(255,255,255,0.5)" />
          </View>
          <View style={cardStyles.placeholderLabel}>
            <Ionicons name="image-outline" size={14} color="rgba(255,255,255,0.55)" />
            <Text style={cardStyles.placeholderLabelText}>No photo attached</Text>
          </View>
        </LinearGradient>
      )}

      {/* Card Body */}
      <View style={cardStyles.content}>
        <View style={cardStyles.header}>
          <View style={[cardStyles.statusBadge, { backgroundColor: status.bg }]}>
            <Ionicons name={status.icon} size={12} color={status.color} />
            <Text style={[cardStyles.statusText, { color: status.color }]}>{report.status}</Text>
          </View>
          <TouchableOpacity onPress={onDelete} style={cardStyles.deleteBtn}>
            <Ionicons name="trash-outline" size={16} color={Colors.textMuted} />
          </TouchableOpacity>
        </View>

        <Text style={cardStyles.hazardType}>{report.hazardType}</Text>

        <View style={cardStyles.metaRow}>
          <Ionicons name="location-outline" size={13} color={Colors.textMuted} />
          <Text style={cardStyles.location} numberOfLines={1}>{report.location}</Text>
        </View>

        <View style={cardStyles.footer}>
          <View style={[cardStyles.sevBadge, { backgroundColor: sevBg }]}>
            <Text style={[cardStyles.sevText, { color: sevColor }]}>{report.severity}</Text>
          </View>
          <View style={cardStyles.dateRow}>
            <Ionicons name="calendar-outline" size={12} color={Colors.textMuted} />
            <Text style={cardStyles.date}>{formatted}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const cardStyles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  image: {
    width: '100%',
    height: 150,
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    width: '100%',
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  placeholderIconWrap: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  placeholderLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  placeholderLabelText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.55)',
  },
  content: {
    padding: 14,
    gap: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  deleteBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hazardType: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  location: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sevBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  sevText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  date: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
  },
});

export default function ReportsScreen() {
  const insets = useSafeAreaInsets();
  const { reports, isLoading, deleteReport } = useReports();
  const [filter, setFilter] = useState<ReportStatus | 'All'>('All');
  const [refreshing, setRefreshing] = useState(false);

  const filtered = filter === 'All' ? reports : reports.filter(r => r.status === filter);

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 800));
    setRefreshing(false);
  };

  const handleDelete = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    deleteReport(id);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 0) }]}>
      <View style={styles.header}>
        <Text style={styles.title}>My Reports</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{reports.length}</Text>
        </View>
      </View>

      {/* Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {FILTER_OPTIONS.map(item => (
          <TouchableOpacity
            key={item}
            style={[styles.filterChip, filter === item && styles.filterChipActive]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setFilter(item);
            }}
            activeOpacity={0.85}
          >
            <Text style={[styles.filterText, filter === item && styles.filterTextActive]}>
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="document-text-outline" size={48} color={Colors.textMuted} />
          <Text style={styles.emptyTitle}>No reports yet</Text>
          <Text style={styles.emptyDesc}>Submit a hazard report and it will appear here.</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          contentContainerStyle={[
            styles.list,
            { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0) + 90 },
          ]}
          showsVerticalScrollIndicator={false}
          scrollEnabled={filtered.length > 0}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
          }
          renderItem={({ item }) => (
            <ReportCard report={item} onDelete={() => handleDelete(item.id)} />
          )}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        />
      )}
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
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  countBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },
  countText: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
    color: Colors.white,
  },
  filters: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignSelf: 'flex-start',
    flexShrink: 0,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.textSecondary,
  },
  filterTextActive: {
    color: Colors.white,
  },
  list: {
    paddingHorizontal: 20,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  emptyDesc: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
