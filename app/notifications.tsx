import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';
import * as Haptics from 'expo-haptics';

type NotifCategory = 'All' | 'Alerts' | 'Reports' | 'System';

interface Notification {
  id: string;
  category: 'Alerts' | 'Reports' | 'System';
  title: string;
  body: string;
  time: string;
  read: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  iconBg: string;
}

const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 'n1',
    category: 'Alerts',
    title: 'High-Risk Corridor Active',
    body: 'NH-44 Highway has crossed risk threshold 85. Exercise caution while driving.',
    time: '5 min ago',
    read: false,
    icon: 'warning',
    iconColor: Colors.danger,
    iconBg: Colors.dangerLight,
  },
  {
    id: 'n2',
    category: 'Reports',
    title: 'Report Verified',
    body: 'Your Pothole report at Connaught Place has been verified by local authorities.',
    time: '1 hr ago',
    read: false,
    icon: 'checkmark-circle',
    iconColor: Colors.primary,
    iconBg: Colors.accentLight,
  },
  {
    id: 'n3',
    category: 'Alerts',
    title: 'Waterlogging Warning',
    body: 'Heavy rainfall detected near Lajpat Nagar. Roads may be flooded.',
    time: '2 hrs ago',
    read: false,
    icon: 'water',
    iconColor: '#0369A1',
    iconBg: '#E0F2FE',
  },
  {
    id: 'n4',
    category: 'Reports',
    title: 'Action Initiated',
    body: 'Municipal team dispatched to fix Broken Streetlight at Lajpat Nagar.',
    time: '3 hrs ago',
    read: true,
    icon: 'construct',
    iconColor: Colors.accent,
    iconBg: '#E0F2FE',
  },
  {
    id: 'n5',
    category: 'System',
    title: 'Risk Score Updated',
    body: 'Your local area risk score has been updated to 72 (High). Stay alert.',
    time: 'Yesterday',
    read: true,
    icon: 'analytics',
    iconColor: '#7C3AED',
    iconBg: '#F3E8FF',
  },
  {
    id: 'n6',
    category: 'Reports',
    title: 'Report Resolved',
    body: 'Waterlogging at ITO Junction has been resolved. +80 Citizen Points added.',
    time: 'Yesterday',
    read: true,
    icon: 'checkmark-done-circle',
    iconColor: Colors.success,
    iconBg: Colors.successLight,
  },
  {
    id: 'n7',
    category: 'Alerts',
    title: 'Road Closure Alert',
    body: 'Rajpath closed for maintenance from 10 PM to 6 AM. Use alternate routes.',
    time: '2 days ago',
    read: true,
    icon: 'close-circle',
    iconColor: Colors.warning,
    iconBg: Colors.warningLight,
  },
  {
    id: 'n8',
    category: 'System',
    title: 'Monthly Safety Report',
    body: 'Your March safety summary is ready. You filed 3 reports and earned 150 points.',
    time: '2 days ago',
    read: true,
    icon: 'document-text',
    iconColor: Colors.textSecondary,
    iconBg: Colors.background,
  },
];

const CATEGORIES: NotifCategory[] = ['All', 'Alerts', 'Reports', 'System'];

function NotifItem({
  item,
  onRead,
}: {
  item: Notification;
  onRead: (id: string) => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.notifItem, item.read && styles.notifItemRead]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onRead(item.id);
      }}
      activeOpacity={0.85}
    >
      {!item.read && <View style={styles.unreadDot} />}
      <View style={[styles.notifIcon, { backgroundColor: item.iconBg }]}>
        <Ionicons name={item.icon} size={20} color={item.iconColor} />
      </View>
      <View style={styles.notifContent}>
        <View style={styles.notifHeader}>
          <Text style={[styles.notifTitle, item.read && styles.notifTitleRead]} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.notifTime}>{item.time}</Text>
        </View>
        <Text style={styles.notifBody} numberOfLines={2}>{item.body}</Text>
        <View style={[styles.catChip, { backgroundColor: item.iconBg }]}>
          <Text style={[styles.catChipText, { color: item.iconColor }]}>{item.category}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const [activeCategory, setActiveCategory] = useState<NotifCategory>('All');

  const unreadCount = notifications.filter(n => !n.read).length;

  const filtered =
    activeCategory === 'All'
      ? notifications
      : notifications.filter(n => n.category === activeCategory);

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllRead = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 0) },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>Notifications</Text>
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>
        {unreadCount > 0 ? (
          <TouchableOpacity onPress={markAllRead} style={styles.markAllBtn}>
            <Text style={styles.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 80 }} />
        )}
      </View>

      {/* Category Filter */}
      <View style={styles.categories}>
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat}
            style={[styles.catTab, activeCategory === cat && styles.catTabActive]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setActiveCategory(cat);
            }}
            activeOpacity={0.85}
          >
            <Text style={[styles.catTabText, activeCategory === cat && styles.catTabTextActive]}>
              {cat}
            </Text>
            {cat !== 'All' && (
              <Text style={[styles.catCount, activeCategory === cat && styles.catCountActive]}>
                {notifications.filter(n => n.category === cat && !n.read).length > 0
                  ? notifications.filter(n => n.category === cat && !n.read).length
                  : notifications.filter(n => n.category === cat).length}
              </Text>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="notifications-off-outline" size={48} color={Colors.textMuted} />
          <Text style={styles.emptyTitle}>No notifications</Text>
          <Text style={styles.emptyDesc}>You're all caught up.</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          contentContainerStyle={[
            styles.list,
            {
              paddingBottom:
                insets.bottom + (Platform.OS === 'web' ? 34 : 0) + 24,
            },
          ]}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <NotifItem item={item} onRead={markAsRead} />
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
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
    gap: 10,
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
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 2,
  },
  title: { fontSize: 20, fontFamily: 'Inter_700Bold', color: Colors.text },
  unreadBadge: {
    backgroundColor: Colors.danger,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadBadgeText: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
    color: Colors.white,
  },
  markAllBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: Colors.accentLight,
  },
  markAllText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.primary,
  },
  categories: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 6,
  },
  catTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  catTabActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  catTabText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textSecondary,
  },
  catTabTextActive: { color: Colors.white },
  catCount: {
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    color: Colors.textMuted,
    backgroundColor: Colors.background,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  catCountActive: {
    color: Colors.primary,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  list: { paddingHorizontal: 16 },
  separator: { height: 1, backgroundColor: Colors.border, marginHorizontal: 16 },
  notifItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.white,
    padding: 14,
    gap: 12,
    position: 'relative',
  },
  notifItemRead: { opacity: 0.75 },
  unreadDot: {
    position: 'absolute',
    left: 6,
    top: 18,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  notifIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  notifContent: { flex: 1, gap: 4 },
  notifHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  notifTitle: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
    lineHeight: 19,
  },
  notifTitleRead: { fontFamily: 'Inter_500Medium', color: Colors.textSecondary },
  notifTime: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
    flexShrink: 0,
    marginTop: 2,
  },
  notifBody: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  catChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 2,
  },
  catChipText: { fontSize: 10, fontFamily: 'Inter_600SemiBold' },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  emptyTitle: { fontSize: 18, fontFamily: 'Inter_700Bold', color: Colors.text },
  emptyDesc: { fontSize: 14, fontFamily: 'Inter_400Regular', color: Colors.textSecondary },
});
