import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Platform,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Rect, Line, Circle, G, Path, Text as SvgText } from 'react-native-svg';
import Colors from '@/constants/colors';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - 72;

const MONTHLY_DATA = [
  { month: 'Sep', accidents: 420 },
  { month: 'Oct', accidents: 380 },
  { month: 'Nov', accidents: 450 },
  { month: 'Dec', accidents: 510 },
  { month: 'Jan', accidents: 390 },
  { month: 'Feb', accidents: 360 },
  { month: 'Mar', accidents: 280 },
];

const WEATHER_DATA = [
  { label: 'Clear', value: 35, color: Colors.success },
  { label: 'Rain', value: 28, color: Colors.accent },
  { label: 'Fog', value: 22, color: Colors.textMuted },
  { label: 'Other', value: 15, color: Colors.warning },
];

function BarChart() {
  const animVal = useRef(new Animated.Value(0)).current;
  const H = 150;
  const barW = (CHART_WIDTH - 20) / MONTHLY_DATA.length - 8;
  const maxVal = Math.max(...MONTHLY_DATA.map(d => d.accidents));

  useEffect(() => {
    Animated.timing(animVal, { toValue: 1, duration: 1000, useNativeDriver: false }).start();
  }, []);

  return (
    <Svg width={CHART_WIDTH} height={H + 30}>
      {/* Y axis lines */}
      {[0.25, 0.5, 0.75, 1].map((factor, i) => (
        <Line
          key={i}
          x1={0}
          y1={H - H * factor}
          x2={CHART_WIDTH}
          y2={H - H * factor}
          stroke={Colors.border}
          strokeWidth={1}
          strokeDasharray="4 4"
        />
      ))}
      {MONTHLY_DATA.map((d, i) => {
        const barH = (d.accidents / maxVal) * H * 0.85;
        const x = i * (barW + 8) + 4;
        const y = H - barH;
        const isLast = i === MONTHLY_DATA.length - 1;
        return (
          <G key={i}>
            <Rect
              x={x}
              y={y}
              width={barW}
              height={barH}
              fill={isLast ? Colors.success : Colors.primary}
              rx={6}
              opacity={0.85}
            />
            <SvgText
              x={x + barW / 2}
              y={H + 18}
              textAnchor="middle"
              fontSize={9}
              fontWeight="500"
              fill={Colors.textMuted}
            >
              {d.month}
            </SvgText>
          </G>
        );
      })}
    </Svg>
  );
}

function DonutChart() {
  const total = WEATHER_DATA.reduce((a, d) => a + d.value, 0);
  const R = 60;
  const cx = 80;
  const cy = 70;
  let startAngle = -Math.PI / 2;

  const slices = WEATHER_DATA.map(d => {
    const angle = (d.value / total) * 2 * Math.PI;
    const endAngle = startAngle + angle;
    const x1 = cx + R * Math.cos(startAngle);
    const y1 = cy + R * Math.sin(startAngle);
    const x2 = cx + R * Math.cos(endAngle);
    const y2 = cy + R * Math.sin(endAngle);
    const large = angle > Math.PI ? 1 : 0;
    const innerR = 34;
    const xi1 = cx + innerR * Math.cos(startAngle);
    const yi1 = cy + innerR * Math.sin(startAngle);
    const xi2 = cx + innerR * Math.cos(endAngle);
    const yi2 = cy + innerR * Math.sin(endAngle);
    const path = `M ${xi1} ${yi1} A ${innerR} ${innerR} 0 ${large} 1 ${xi2} ${yi2} L ${x2} ${y2} A ${R} ${R} 0 ${large} 0 ${x1} ${y1} Z`;
    const slice = { ...d, path, startAngle, endAngle };
    startAngle = endAngle;
    return slice;
  });

  return (
    <View style={donutStyles.container}>
      <Svg width={160} height={140}>
        {slices.map((s, i) => (
          <Path key={i} d={s.path} fill={s.color} opacity={0.9} />
        ))}
        <Circle cx={cx} cy={cy} r={30} fill="white" />
        <SvgText x={cx} y={cy - 4} textAnchor="middle" fontSize={12} fontWeight="700" fill={Colors.text}>
          Weather
        </SvgText>
        <SvgText x={cx} y={cy + 14} textAnchor="middle" fontSize={9} fill={Colors.textMuted}>
          Impact
        </SvgText>
      </Svg>
      <View style={donutStyles.legend}>
        {WEATHER_DATA.map((d, i) => (
          <View key={i} style={donutStyles.legendItem}>
            <View style={[donutStyles.legendDot, { backgroundColor: d.color }]} />
            <Text style={donutStyles.legendLabel}>{d.label}</Text>
            <Text style={[donutStyles.legendVal, { color: d.color }]}>{d.value}%</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const donutStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  legend: {
    flex: 1,
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendLabel: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.text,
  },
  legendVal: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
  },
});

function NightDayChart() {
  const nightW = (CHART_WIDTH * 0.63);
  const dayW = (CHART_WIDTH * 0.37);

  return (
    <View style={ndStyles.container}>
      <View style={ndStyles.row}>
        <View style={[ndStyles.bar, { width: nightW, backgroundColor: Colors.primary }]}>
          <Ionicons name="moon" size={14} color="white" />
          <Text style={ndStyles.barLabel}>Night Risk</Text>
          <Text style={ndStyles.barPct}>63%</Text>
        </View>
        <View style={[ndStyles.bar, { width: dayW, backgroundColor: Colors.accent }]}>
          <Ionicons name="sunny" size={14} color="white" />
          <Text style={ndStyles.barLabel}>Day</Text>
          <Text style={ndStyles.barPct}>37%</Text>
        </View>
      </View>
      <Text style={ndStyles.caption}>
        Accidents are 70% more likely between 10 PM and 5 AM
      </Text>
    </View>
  );
}

const ndStyles = StyleSheet.create({
  container: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 4,
    height: 56,
    borderRadius: 12,
    overflow: 'hidden',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 8,
  },
  barLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.white,
  },
  barPct: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    color: Colors.white,
  },
  caption: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    lineHeight: 16,
  },
});

const REGIONAL_INSIGHTS = [
  { area: 'NH-44 Corridor', incidents: 142, trend: 'up' as const, change: '+12%' },
  { area: 'Ring Road Section', incidents: 98, trend: 'down' as const, change: '-8%' },
  { area: 'Urban Core', incidents: 76, trend: 'up' as const, change: '+4%' },
];

export default function InsightsScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + (Platform.OS === 'web' ? 67 : 0) }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.title}>Safety Insights</Text>
          <Text style={styles.subtitle}>Regional accident intelligence</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 0) + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <LinearGradient colors={[Colors.danger, '#B91C1C']} style={styles.summaryCard}>
            <Ionicons name="trending-down" size={20} color="rgba(255,255,255,0.8)" />
            <Text style={styles.summaryVal}>-18%</Text>
            <Text style={styles.summaryLabel}>Monthly Accidents</Text>
          </LinearGradient>
          <LinearGradient colors={[Colors.success, '#15803D']} style={styles.summaryCard}>
            <Ionicons name="shield-checkmark" size={20} color="rgba(255,255,255,0.8)" />
            <Text style={styles.summaryVal}>+34%</Text>
            <Text style={styles.summaryLabel}>Reports Resolved</Text>
          </LinearGradient>
        </View>

        {/* Monthly Chart */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Monthly Accidents (2025-26)</Text>
            <View style={styles.trendBadge}>
              <Ionicons name="trending-down" size={14} color={Colors.success} />
              <Text style={styles.trendText}>Improving</Text>
            </View>
          </View>
          <BarChart />
          <View style={styles.chartLegendRow}>
            <View style={styles.chartLegendItem}>
              <View style={[styles.chartLegendDot, { backgroundColor: Colors.primary }]} />
              <Text style={styles.chartLegendLabel}>Past months</Text>
            </View>
            <View style={styles.chartLegendItem}>
              <View style={[styles.chartLegendDot, { backgroundColor: Colors.success }]} />
              <Text style={styles.chartLegendLabel}>Current month</Text>
            </View>
          </View>
        </View>

        {/* Night vs Day */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Night vs Day Risk</Text>
          <NightDayChart />
        </View>

        {/* Weather Impact */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Weather Impact on Accidents</Text>
          <DonutChart />
        </View>

        {/* Regional Insights */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Regional Insights</Text>
          <View style={styles.regionList}>
            {REGIONAL_INSIGHTS.map((r, i) => (
              <View key={i} style={styles.regionItem}>
                <View style={styles.regionLeft}>
                  <Text style={styles.regionName}>{r.area}</Text>
                  <Text style={styles.regionIncidents}>{r.incidents} incidents this month</Text>
                </View>
                <View style={[
                  styles.regionTrend,
                  { backgroundColor: r.trend === 'up' ? Colors.dangerLight : Colors.successLight }
                ]}>
                  <Ionicons
                    name={r.trend === 'up' ? 'trending-up' : 'trending-down'}
                    size={14}
                    color={r.trend === 'up' ? Colors.danger : Colors.success}
                  />
                  <Text style={[styles.regionChange, { color: r.trend === 'up' ? Colors.danger : Colors.success }]}>
                    {r.change}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Safety Tip */}
        <LinearGradient colors={[Colors.primary, Colors.primaryLight]} style={styles.safetyTip}>
          <Ionicons name="bulb" size={20} color={Colors.accentLight} />
          <View style={{ flex: 1 }}>
            <Text style={styles.safetyTipTitle}>Safety Tip of the Day</Text>
            <Text style={styles.safetyTipText}>
              More than 70% of accidents occur within 10 km of the driver's home. Stay alert on familiar roads — complacency kills.
            </Text>
          </View>
        </LinearGradient>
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
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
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
  headerText: {
    gap: 2,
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
  },
  content: {
    paddingHorizontal: 20,
    gap: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    gap: 6,
  },
  summaryVal: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    color: Colors.white,
  },
  summaryLabel: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: 'rgba(255,255,255,0.75)',
  },
  chartCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 18,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chartTitle: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    color: Colors.text,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.successLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  trendText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.success,
  },
  chartLegendRow: {
    flexDirection: 'row',
    gap: 16,
  },
  chartLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chartLegendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  chartLegendLabel: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: Colors.textSecondary,
  },
  regionList: {
    gap: 10,
  },
  regionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  regionLeft: {
    gap: 2,
    flex: 1,
  },
  regionName: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.text,
  },
  regionIncidents: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
  },
  regionTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  regionChange: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
  safetyTip: {
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  safetyTipTitle: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    color: Colors.white,
    marginBottom: 4,
  },
  safetyTipText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 18,
  },
});
