import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Colors from '@/constants/colors';
import * as Haptics from 'expo-haptics';

interface ToggleSetting {
  id: string;
  label: string;
  desc: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconBg: string;
  iconColor: string;
  value: boolean;
}

export default function AppSettingsScreen() {
  const insets = useSafeAreaInsets();

  const [settings, setSettings] = useState<ToggleSetting[]>([
    {
      id: 'hazard_alerts',
      label: 'Hazard Alerts',
      desc: 'Get notified of hazards near your location',
      icon: 'warning-outline',
      iconBg: Colors.warningLight,
      iconColor: Colors.warning,
      value: true,
    },
    {
      id: 'emergency_alerts',
      label: 'Emergency Corridor Alerts',
      desc: 'High-priority alerts for active risk corridors',
      icon: 'alert-circle-outline',
      iconBg: Colors.dangerLight,
      iconColor: Colors.danger,
      value: true,
    },
    {
      id: 'report_updates',
      label: 'Report Status Updates',
      desc: 'Updates when your reports are reviewed or resolved',
      icon: 'document-text-outline',
      iconBg: Colors.accentLight,
      iconColor: Colors.primary,
      value: true,
    },
    {
      id: 'location',
      label: 'Background Location',
      desc: 'Use location to auto-calculate risk near you',
      icon: 'location-outline',
      iconBg: Colors.successLight,
      iconColor: Colors.success,
      value: false,
    },
    {
      id: 'analytics',
      label: 'Anonymous Analytics',
      desc: 'Help improve the app by sharing usage data',
      icon: 'bar-chart-outline',
      iconBg: '#F3E8FF',
      iconColor: '#7C3AED',
      value: true,
    },
  ]);

  const toggle = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSettings(prev =>
      prev.map(s => (s.id === id ? { ...s, value: !s.value } : s))
    );
  };

  const SECTIONS = [
    {
      title: 'Notifications',
      items: ['hazard_alerts', 'emergency_alerts', 'report_updates'],
    },
    {
      title: 'Privacy',
      items: ['location', 'analytics'],
    },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 0) }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>App Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0) + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {SECTIONS.map(section => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.card}>
              {section.items.map((id, i) => {
                const setting = settings.find(s => s.id === id)!;
                return (
                  <View
                    key={id}
                    style={[styles.settingRow, i < section.items.length - 1 && styles.settingBorder]}
                  >
                    <View style={[styles.settingIcon, { backgroundColor: setting.iconBg }]}>
                      <Ionicons name={setting.icon} size={18} color={setting.iconColor} />
                    </View>
                    <View style={styles.settingContent}>
                      <Text style={styles.settingLabel}>{setting.label}</Text>
                      <Text style={styles.settingDesc}>{setting.desc}</Text>
                    </View>
                    <Switch
                      value={setting.value}
                      onValueChange={() => toggle(setting.id)}
                      trackColor={{ false: Colors.border, true: Colors.primary }}
                      thumbColor={Colors.white}
                      ios_backgroundColor={Colors.border}
                    />
                  </View>
                );
              })}
            </View>
          </View>
        ))}

        {/* App Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.card}>
            {[
              { label: 'App Version', value: '1.0.0', icon: 'information-circle-outline' as const },
              { label: 'Data Last Updated', value: '17 Mar 2026', icon: 'refresh-outline' as const },
              { label: 'Ministry of Road Transport', value: 'Government of India', icon: 'business-outline' as const },
            ].map((item, i) => (
              <View key={item.label} style={[styles.infoRow, i < 2 && styles.settingBorder]}>
                <Ionicons name={item.icon} size={18} color={Colors.textSecondary} />
                <View style={styles.settingContent}>
                  <Text style={styles.settingLabel}>{item.label}</Text>
                  <Text style={styles.infoValue}>{item.value}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <TouchableOpacity style={styles.dangerBtn} activeOpacity={0.85}>
          <Ionicons name="trash-outline" size={18} color={Colors.danger} />
          <Text style={styles.dangerBtnText}>Clear App Cache</Text>
        </TouchableOpacity>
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
  section: { gap: 10 },
  sectionTitle: { fontSize: 14, fontFamily: 'Inter_700Bold', color: Colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.8 },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  settingBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  settingIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingContent: { flex: 1, gap: 2 },
  settingLabel: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: Colors.text },
  settingDesc: { fontSize: 12, fontFamily: 'Inter_400Regular', color: Colors.textSecondary, lineHeight: 16 },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  infoValue: { fontSize: 13, fontFamily: 'Inter_400Regular', color: Colors.textMuted },
  dangerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.dangerLight,
    borderRadius: 14,
    paddingVertical: 14,
  },
  dangerBtnText: { fontSize: 15, fontFamily: 'Inter_600SemiBold', color: Colors.danger },
});
