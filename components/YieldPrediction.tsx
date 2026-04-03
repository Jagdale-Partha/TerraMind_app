import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Rect, Text as SvgText, Line } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Shadow, FontSize, Spacing } from '../constants/theme';

const W = Dimensions.get('window').width - 80;
const H = 120;

const BARS = [
  { label: 'FY22', value: 52, color: Colors.border },
  { label: 'FY23', value: 61, color: Colors.border },
  { label: 'FY24', value: 58, color: Colors.border },
  { label: 'FY25', value: 72, color: Colors.primary },
  { label: 'Pred', value: 89, color: Colors.primaryMedium, projected: true },
];

const maxVal = Math.max(...BARS.map(b => b.value));

export default function YieldPrediction() {
  const barW = (W - 40) / BARS.length - 8;

  return (
    <View style={[styles.card, Shadow.md]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Yield Prediction</Text>
          <Text style={styles.subtitle}>With recommended treatment plan</Text>
        </View>
        <View style={styles.upliftBadge}>
          <Ionicons name="trending-up" size={16} color={Colors.success} />
          <Text style={styles.upliftText}>+23.6%</Text>
        </View>
      </View>

      <Svg width={W} height={H}>
        {/* Baseline */}
        <Line x1={20} y1={H - 20} x2={W - 10} y2={H - 20} stroke={Colors.border} strokeWidth={1} />
        {BARS.map((b, i) => {
          const bH = ((b.value / maxVal) * (H - 40));
          const x = 20 + i * ((W - 40) / BARS.length) + 4;
          const y = H - 20 - bH;
          return (
            <React.Fragment key={b.label}>
              <Rect
                x={x}
                y={y}
                width={barW}
                height={bH}
                rx={5}
                fill={b.color}
                opacity={b.projected ? 0.85 : 1}
              />
              <SvgText
                x={x + barW / 2}
                y={y - 4}
                fontSize={9}
                fill={b.projected ? Colors.primary : Colors.textMuted}
                textAnchor="middle"
                fontFamily="Inter_600SemiBold"
              >
                {b.value}t
              </SvgText>
              <SvgText
                x={x + barW / 2}
                y={H - 6}
                fontSize={9}
                fill={b.projected ? Colors.primary : Colors.textMuted}
                textAnchor="middle"
                fontFamily="Inter_400Regular"
              >
                {b.label}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>

      <View style={styles.predRow}>
        <View style={styles.predItem}>
          <Ionicons name="calendar-outline" size={14} color={Colors.primary} />
          <Text style={styles.predLabel}>Planting Window</Text>
          <Text style={styles.predValue}>Jun 10 – Jun 24</Text>
        </View>
        <View style={styles.separator} />
        <View style={styles.predItem}>
          <Ionicons name="ribbon-outline" size={14} color={Colors.primary} />
          <Text style={styles.predLabel}>Expected Yield</Text>
          <Text style={styles.predValue}>89 t/ha</Text>
        </View>
        <View style={styles.separator} />
        <View style={styles.predItem}>
          <Ionicons name="cash-outline" size={14} color={Colors.primary} />
          <Text style={styles.predLabel}>Est. Revenue</Text>
          <Text style={styles.predValue}>₹2.9L/ha</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.lg,
    color: Colors.textDark,
  },
  subtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  upliftBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.success + '20',
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  upliftText: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.md,
    color: Colors.success,
  },
  predRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: Spacing.md,
    marginTop: Spacing.sm,
  },
  predItem: { flex: 1, alignItems: 'center', gap: 3 },
  predLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  predValue: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.sm,
    color: Colors.textDark,
    textAlign: 'center',
  },
  separator: {
    width: 1,
    backgroundColor: Colors.border,
    marginVertical: 4,
  },
});
