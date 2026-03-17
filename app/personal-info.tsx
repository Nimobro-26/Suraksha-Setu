import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import * as Haptics from 'expo-haptics';

export default function PersonalInfoScreen() {
  const insets = useSafeAreaInsets();
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.city || '');
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateUser({ name, phone, city });
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleEdit = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditing(true);
    setSaved(false);
  };

  const fields = [
    { label: 'Full Name', value: name, setter: setName, icon: 'person-outline' as const, keyboard: 'default' as const },
    { label: 'Mobile Number', value: phone, setter: setPhone, icon: 'call-outline' as const, keyboard: 'phone-pad' as const },
    { label: 'City / District', value: city, setter: setCity, icon: 'location-outline' as const, keyboard: 'default' as const },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 0) }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Personal Information</Text>
        <TouchableOpacity
          onPress={editing ? handleSave : handleEdit}
          style={styles.editBtn}
        >
          <Text style={[styles.editBtnText, editing && { color: Colors.success }]}>
            {editing ? 'Save' : 'Edit'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0) + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <LinearGradient colors={[Colors.primaryDark, Colors.primary]} style={styles.avatar}>
            <Text style={styles.avatarText}>{name.charAt(0).toUpperCase() || 'U'}</Text>
          </LinearGradient>
          <Text style={styles.avatarName}>{name}</Text>
          <View style={styles.govTag}>
            <Ionicons name="shield-checkmark" size={12} color={Colors.primary} />
            <Text style={styles.govTagText}>GoI Verified Citizen</Text>
          </View>
        </View>

        {saved && (
          <View style={styles.savedBanner}>
            <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
            <Text style={styles.savedText}>Changes saved successfully</Text>
          </View>
        )}

        {/* Fields */}
        <View style={styles.fieldsCard}>
          {fields.map((field, i) => (
            <View key={field.label} style={[styles.fieldRow, i < fields.length - 1 && styles.fieldBorder]}>
              <View style={styles.fieldIcon}>
                <Ionicons name={field.icon} size={18} color={Colors.primary} />
              </View>
              <View style={styles.fieldContent}>
                <Text style={styles.fieldLabel}>{field.label}</Text>
                {editing ? (
                  <TextInput
                    style={styles.fieldInput}
                    value={field.value}
                    onChangeText={field.setter}
                    keyboardType={field.keyboard}
                    returnKeyType="done"
                    autoCorrect={false}
                  />
                ) : (
                  <Text style={styles.fieldValue}>{field.value || '—'}</Text>
                )}
              </View>
              {editing && (
                <Ionicons name="create-outline" size={16} color={Colors.textMuted} />
              )}
            </View>
          ))}
        </View>

        {/* Read-only fields */}
        <View style={styles.fieldsCard}>
          {[
            { label: 'Member Since', value: user?.joinedDate || 'Jan 2025', icon: 'calendar-outline' as const },
            { label: 'Citizen ID', value: `SS-${user?.id?.slice(-6).toUpperCase() || '001'}`, icon: 'card-outline' as const },
            { label: 'Reports Filed', value: `${user?.reportsCount || 0} reports`, icon: 'document-text-outline' as const },
          ].map((field, i) => (
            <View key={field.label} style={[styles.fieldRow, i < 2 && styles.fieldBorder]}>
              <View style={styles.fieldIcon}>
                <Ionicons name={field.icon} size={18} color={Colors.textSecondary} />
              </View>
              <View style={styles.fieldContent}>
                <Text style={styles.fieldLabel}>{field.label}</Text>
                <Text style={styles.fieldValue}>{field.value}</Text>
              </View>
              <View style={styles.lockedBadge}>
                <Ionicons name="lock-closed" size={11} color={Colors.textMuted} />
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.disclaimer}>
          Your personal data is protected under the Digital Personal Data Protection Act, 2023 (DPDPA). Information is used solely for road safety purposes.
        </Text>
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
  title: {
    flex: 1,
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
    marginLeft: 12,
  },
  editBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  editBtnText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.primary,
  },
  content: { paddingHorizontal: 20, gap: 16 },
  avatarSection: { alignItems: 'center', paddingVertical: 12, gap: 8 },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 32, fontFamily: 'Inter_700Bold', color: Colors.white },
  avatarName: { fontSize: 18, fontFamily: 'Inter_700Bold', color: Colors.text },
  govTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.accentLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  govTagText: { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: Colors.primary },
  savedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.successLight,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  savedText: { fontSize: 13, fontFamily: 'Inter_500Medium', color: Colors.success },
  fieldsCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  fieldBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  fieldIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldContent: { flex: 1, gap: 2 },
  fieldLabel: { fontSize: 11, fontFamily: 'Inter_500Medium', color: Colors.textMuted },
  fieldValue: { fontSize: 15, fontFamily: 'Inter_500Medium', color: Colors.text },
  fieldInput: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: Colors.text,
    borderBottomWidth: 1.5,
    borderBottomColor: Colors.primary,
    paddingVertical: 2,
  },
  lockedBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disclaimer: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: 8,
  },
});
