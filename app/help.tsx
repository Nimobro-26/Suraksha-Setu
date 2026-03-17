import React, { useState } from 'react';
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
import * as Haptics from 'expo-haptics';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

const FAQS = [
  {
    q: 'How do I report a road hazard?',
    a: 'Tap the Report tab (red button) at the bottom. Select the hazard type, add a photo, detect your location, and submit. Your report goes directly to the local authorities.',
  },
  {
    q: 'How is the Risk Score calculated?',
    a: 'Risk Score = (Accident Density × 0.4) + (Weather Risk × 0.2) + (Hazard Reports × 0.2) + (Traffic Density × 0.2). Scores are updated every 6 hours.',
  },
  {
    q: 'What happens after I submit a report?',
    a: 'Your report goes to the relevant municipal authority. It moves through: Under Review → Verified → Action Initiated → Resolved. You earn points at each stage.',
  },
  {
    q: 'How do I earn Citizen Points?',
    a: 'Earn 20 pts for submitting a report, +50 pts when it\'s verified, and +80 pts when resolved. Points unlock badges and rewards like vouchers.',
  },
  {
    q: 'What is the Emergency Corridor feature?',
    a: 'When a stretch of road has an exceptionally high risk score (usually 85+), we activate an Emergency Corridor alert. It shows safety advisories and alternate routes.',
  },
  {
    q: 'Is my personal data safe?',
    a: 'Yes. All data is protected under the Digital Personal Data Protection Act (DPDPA), 2023. We never share personally identifiable information with third parties.',
  },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);

  const toggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setOpen(v => !v);
  };

  return (
    <View style={faqStyles.item}>
      <TouchableOpacity style={faqStyles.question} onPress={toggle} activeOpacity={0.85}>
        <Text style={faqStyles.questionText}>{q}</Text>
        <Ionicons
          name={open ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={Colors.textSecondary}
        />
      </TouchableOpacity>
      {open && (
        <View style={faqStyles.answer}>
          <Text style={faqStyles.answerText}>{a}</Text>
        </View>
      )}
    </View>
  );
}

const faqStyles = StyleSheet.create({
  item: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  question: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  questionText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
    lineHeight: 20,
  },
  answer: {
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  answerText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    lineHeight: 20,
  },
});

const CONTACT_OPTIONS = [
  {
    id: 'toll',
    label: 'Road Safety Helpline',
    value: '1800-11-5555',
    desc: '24/7 Toll-Free',
    icon: 'call' as const,
    color: Colors.success,
    bg: Colors.successLight,
  },
  {
    id: 'email',
    label: 'Email Support',
    value: 'help@surakshasetu.gov.in',
    desc: 'Response within 24 hours',
    icon: 'mail' as const,
    color: Colors.primary,
    bg: Colors.accentLight,
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp Support',
    value: '+91 98765 00001',
    desc: 'Mon – Sat, 9 AM to 6 PM',
    icon: 'logo-whatsapp' as const,
    color: '#25D366',
    bg: '#F0FDF4',
  },
];

export default function HelpScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 0) }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Help & Support</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0) + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Card */}
        <LinearGradient colors={[Colors.primary, Colors.primaryLight]} style={styles.heroCard}>
          <View style={styles.heroIcon}>
            <Ionicons name="help-circle" size={32} color={Colors.white} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>How can we help you?</Text>
            <Text style={styles.heroSubtitle}>Browse FAQs or contact our support team</Text>
          </View>
        </LinearGradient>

        {/* Contact Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Us</Text>
          {CONTACT_OPTIONS.map(opt => (
            <TouchableOpacity
              key={opt.id}
              style={styles.contactCard}
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
              activeOpacity={0.85}
            >
              <View style={[styles.contactIcon, { backgroundColor: opt.bg }]}>
                <Ionicons name={opt.icon} size={22} color={opt.color} />
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>{opt.label}</Text>
                <Text style={[styles.contactValue, { color: opt.color }]}>{opt.value}</Text>
                <Text style={styles.contactDesc}>{opt.desc}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        {/* FAQs */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
          <View style={styles.faqCard}>
            {FAQS.map((faq, i) => (
              <FAQItem key={i} q={faq.q} a={faq.a} />
            ))}
          </View>
        </View>

        {/* Report a Bug */}
        <View style={styles.bugCard}>
          <Ionicons name="bug-outline" size={20} color={Colors.warning} />
          <View style={{ flex: 1 }}>
            <Text style={styles.bugTitle}>Found a bug?</Text>
            <Text style={styles.bugDesc}>Help us improve the app by reporting issues.</Text>
          </View>
          <TouchableOpacity
            style={styles.bugBtn}
            onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
          >
            <Text style={styles.bugBtnText}>Report</Text>
          </TouchableOpacity>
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
  heroCard: {
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: { fontSize: 17, fontFamily: 'Inter_700Bold', color: Colors.white },
  heroSubtitle: { fontSize: 13, fontFamily: 'Inter_400Regular', color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  section: { gap: 10 },
  sectionTitle: { fontSize: 16, fontFamily: 'Inter_700Bold', color: Colors.text },
  contactCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 1,
  },
  contactIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactInfo: { flex: 1, gap: 1 },
  contactLabel: { fontSize: 12, fontFamily: 'Inter_500Medium', color: Colors.textMuted },
  contactValue: { fontSize: 15, fontFamily: 'Inter_700Bold' },
  contactDesc: { fontSize: 11, fontFamily: 'Inter_400Regular', color: Colors.textMuted },
  faqCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  bugCard: {
    backgroundColor: Colors.warningLight,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.warning + '40',
  },
  bugTitle: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: Colors.text },
  bugDesc: { fontSize: 12, fontFamily: 'Inter_400Regular', color: Colors.textSecondary },
  bugBtn: {
    backgroundColor: Colors.warning,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  bugBtnText: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: Colors.white },
});
