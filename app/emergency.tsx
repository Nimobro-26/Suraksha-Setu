import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Line, Rect, G, Path } from 'react-native-svg';
import Colors from '@/constants/colors';
import * as Haptics from 'expo-haptics';
import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SAFETY_TIPS = [
  'Reduce speed to below 40 km/h in this corridor',
  'Maintain safe following distance from vehicle ahead',
  'Watch for emergency vehicles — yield immediately',
  'Avoid distracted driving — put your phone down',
  'Use hazard lights if visibility drops',
];

function EmergencyMapVisual() {
  const pulseAnim = useRef(new Animated.Value(0.3)).current;
  const w = SCREEN_WIDTH - 40;
  const h = 180;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: false }),
        Animated.timing(pulseAnim, { toValue: 0.3, duration: 800, useNativeDriver: false }),
      ])
    ).start();
  }, []);

  const corridorColor = pulseAnim.interpolate({
    inputRange: [0.3, 1],
    outputRange: ['rgba(220,38,38,0.2)', 'rgba(220,38,38,0.5)'],
  });

  return (
    <View style={mapStyles.container}>
      <Svg width={w} height={h}>
        <Rect x={0} y={0} width={w} height={h} fill="#FFF5F5" rx={16} />
        {[...Array(6)].map((_, i) => (
          <Line key={`h${i}`} x1={0} y1={(h / 6) * i} x2={w} y2={(h / 6) * i} stroke="#FECACA" strokeWidth={1} />
        ))}
        {[...Array(8)].map((_, i) => (
          <Line key={`v${i}`} x1={(w / 8) * i} y1={0} x2={(w / 8) * i} y2={h} stroke="#FECACA" strokeWidth={1} />
        ))}
        {/* Main Highway */}
        <Rect x={w * 0.05} y={h * 0.42} width={w * 0.9} height={h * 0.16} fill="#FFFFFF" rx={4} />
        <Line x1={w * 0.05} y1={h * 0.5} x2={w * 0.95} y2={h * 0.5} stroke="#CBD5E1" strokeWidth={2} strokeDasharray="10 8" />
        {/* Risk Corridor Highlight */}
        <Rect x={w * 0.25} y={h * 0.38} width={w * 0.5} height={h * 0.24} fill="rgba(220,38,38,0.15)" rx={6} />
        <Rect x={w * 0.25} y={h * 0.38} width={w * 0.5} height={h * 0.24} fill="none" stroke="#DC2626" strokeWidth={2} strokeDasharray="6 4" rx={6} />
        {/* Warning markers */}
        <Circle cx={w * 0.35} cy={h * 0.5} r={8} fill="#DC2626" opacity={0.9} />
        <Circle cx={w * 0.5} cy={h * 0.5} r={8} fill="#DC2626" opacity={0.9} />
        <Circle cx={w * 0.65} cy={h * 0.5} r={8} fill="#DC2626" opacity={0.9} />
        {/* Current location */}
        <Circle cx={w * 0.18} cy={h * 0.5} r={7} fill={Colors.primary} opacity={0.9} />
        <Circle cx={w * 0.18} cy={h * 0.5} r={12} fill={Colors.primary} opacity={0.2} />
        <Circle cx={w * 0.18} cy={h * 0.5} r={3} fill="white" />
        {/* Labels */}
        <Line x1={w * 0} y1={h * 0.2} x2={w * 1} y2={h * 0.2} stroke="#FCA5A5" strokeWidth={1} />
      </Svg>

      <View style={mapStyles.corridorLabel}>
        <Text style={mapStyles.corridorLabelText}>EMERGENCY CORRIDOR ACTIVE</Text>
      </View>
    </View>
  );
}

const mapStyles = StyleSheet.create({
  container: {
    position: 'relative',
    borderRadius: 16,
    overflow: 'hidden',
  },
  corridorLabel: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(220,38,38,0.9)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  corridorLabelText: {
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    color: Colors.white,
    letterSpacing: 1,
  },
});

export default function EmergencyScreen() {
  const insets = useSafeAreaInsets();
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.06, duration: 600, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <View style={[styles.container, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 0) }]}>
      {/* Header */}
      <LinearGradient
        colors={['#DC2626', '#B91C1C']}
        style={styles.alertHeader}
      >
        <View style={styles.alertHeaderTop}>
          <Animated.View style={[styles.alertIconContainer, { transform: [{ scale: pulseAnim }] }]}>
            <Ionicons name="warning" size={28} color={Colors.white} />
          </Animated.View>
          <View style={styles.alertHeaderText}>
            <Text style={styles.alertTitle}>Emergency Alert</Text>
            <Text style={styles.alertSubtitle}>High-Risk Corridor Activated</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.closeHeaderBtn}
          >
            <Ionicons name="close" size={22} color="rgba(255,255,255,0.8)" />
          </TouchableOpacity>
        </View>

        <View style={styles.alertStats}>
          <View style={styles.alertStat}>
            <Text style={styles.alertStatVal}>91</Text>
            <Text style={styles.alertStatLabel}>Risk Score</Text>
          </View>
          <View style={styles.alertStatDivider} />
          <View style={styles.alertStat}>
            <Text style={styles.alertStatVal}>6 hrs</Text>
            <Text style={styles.alertStatLabel}>Active for</Text>
          </View>
          <View style={styles.alertStatDivider} />
          <View style={styles.alertStat}>
            <Text style={styles.alertStatVal}>&lt; 40</Text>
            <Text style={styles.alertStatLabel}>Max km/h</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0) + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Location */}
        <View style={styles.locationCard}>
          <View style={styles.locationHeader}>
            <Ionicons name="location" size={18} color={Colors.danger} />
            <Text style={styles.locationTitle}>National Highway NH-44, Section 3</Text>
          </View>
          <Text style={styles.locationDesc}>
            Major accident + fog conditions causing extreme visibility reduction. Multiple vehicles involved.
          </Text>
        </View>

        {/* Map Visual */}
        <EmergencyMapVisual />

        {/* Reason */}
        <View style={styles.reasonCard}>
          <Text style={styles.sectionTitle}>Activation Reason</Text>
          <View style={styles.reasonItems}>
            {[
              { icon: 'car-outline' as const, text: 'Sudden fog, high accident probability', color: Colors.danger },
              { icon: 'speedometer-outline' as const, text: 'Maximum speed below 40 km/h', color: Colors.warning },
              { icon: 'trash-outline' as const, text: 'Illegal garbage dumping', color: Colors.warning },
            ].map((r, i) => (
              <View key={i} style={styles.reasonItem}>
                <View style={[styles.reasonIcon, { backgroundColor: r.color + '18' }]}>
                  <Ionicons name={r.icon} size={16} color={r.color} />
                </View>
                <Text style={styles.reasonText}>{r.text}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Safety Tips */}
        <View style={styles.safetyCard}>
          <View style={styles.safetyCardHeader}>
            <Ionicons name="shield-checkmark" size={18} color={Colors.primary} />
            <Text style={styles.sectionTitle}>Safety Advisory</Text>
          </View>
          {SAFETY_TIPS.map((tip, i) => (
            <View key={i} style={styles.tipItem}>
              <View style={styles.tipDot} />
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>

        {/* Alternate Route */}
        <TouchableOpacity style={styles.altRouteBtn} activeOpacity={0.85}>
          <LinearGradient
            colors={[Colors.success, '#15803D']}
            style={styles.altRouteBtnGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Ionicons name="navigate" size={20} color={Colors.white} />
            <Text style={styles.altRouteBtnText}>Suggested Alternate Route</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Dismiss */}
        <TouchableOpacity
          style={styles.dismissBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.back();
          }}
          activeOpacity={0.85}
        >
          <Text style={styles.dismissText}>Dismiss Alert</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  alertHeader: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 16,
  },
  alertHeaderTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  alertIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertHeaderText: {
    flex: 1,
    gap: 2,
  },
  alertTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: Colors.white,
  },
  alertSubtitle: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.75)',
  },
  closeHeaderBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    padding: 14,
    gap: 16,
    justifyContent: 'space-around',
  },
  alertStat: {
    alignItems: 'center',
    gap: 2,
  },
  alertStatVal: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: Colors.white,
  },
  alertStatLabel: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.7)',
  },
  alertStatDivider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 16,
  },
  locationCard: {
    backgroundColor: Colors.dangerLight,
    borderRadius: 14,
    padding: 14,
    gap: 6,
    borderLeftWidth: 4,
    borderLeftColor: Colors.danger,
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationTitle: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.danger,
    flex: 1,
  },
  locationDesc: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#7F1D1D',
    lineHeight: 18,
  },
  reasonCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  reasonItems: {
    gap: 10,
  },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  reasonIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reasonText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: Colors.text,
    flex: 1,
  },
  safetyCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  safetyCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  tipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
    marginTop: 5,
  },
  tipText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 20,
  },
  altRouteBtn: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  altRouteBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  altRouteBtnText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.white,
  },
  dismissBtn: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  dismissText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.textSecondary,
  },
});
