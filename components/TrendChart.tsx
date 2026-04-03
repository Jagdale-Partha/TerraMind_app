import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop, Line, Text as SvgText } from 'react-native-svg';
import { Colors, Radius, Shadow, FontSize, Spacing } from '../constants/theme';

const W = Dimensions.get('window').width - 80;
const H = 140;
const MONTHS = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];

const N_DATA = [120, 135, 128, 148, 155, 148];
const PH_DATA = [6.0, 6.1, 6.2, 6.2, 6.3, 6.2];

function mkPath(data: number[], min: number, max: number): string {
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * (W - 40) + 20;
    const y = H - 20 - ((v - min) / (max - min)) * (H - 40);
    return `${x},${y}`;
  });
  return pts.reduce((acc, pt, i) => (i === 0 ? `M ${pt}` : `${acc} L ${pt}`), '');
}

function mkArea(data: number[], min: number, max: number): string {
  const line = mkPath(data, min, max);
  const lastX = (W - 40) + 20;
  const firstX = 20;
  return `${line} L ${lastX},${H - 20} L ${firstX},${H - 20} Z`;
}

interface ChartProps {
  label: string;
  unit: string;
  data: number[];
  color: string;
  min: number;
  max: number;
}

function MiniChart({ label, unit, data, color, min, max }: ChartProps) {
  const current = data[data.length - 1];
  const prev = data[data.length - 2];
  const delta = current - prev;

  return (
    <View style={[styles.chartCard, Shadow.sm]}>
      <View style={styles.chartHeader}>
        <View>
          <Text style={styles.chartLabel}>{label}</Text>
          <Text style={styles.chartUnit}>{unit}</Text>
        </View>
        <View style={styles.currentWrap}>
          <Text style={[styles.currentVal, { color }]}>{current}</Text>
          <View style={[styles.deltaBadge, { backgroundColor: delta >= 0 ? Colors.success + '20' : Colors.danger + '20' }]}>
            <Text style={[styles.deltaText, { color: delta >= 0 ? Colors.success : Colors.danger }]}>
              {delta >= 0 ? '▲' : '▼'} {Math.abs(delta).toFixed(1)}
            </Text>
          </View>
        </View>
      </View>
      <Svg width={W} height={H}>
        <Defs>
          <LinearGradient id={`grad-${label}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <Stop offset="100%" stopColor={color} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        {/* Grid lines */}
        {[0.25, 0.5, 0.75].map((t, i) => (
          <Line
            key={i}
            x1={20} y1={H - 20 - t * (H - 40)}
            x2={W - 20} y2={H - 20 - t * (H - 40)}
            stroke={Colors.border}
            strokeWidth={1}
            strokeDasharray="4,4"
          />
        ))}
        {/* Area */}
        <Path d={mkArea(data, min, max)} fill={`url(#grad-${label})`} />
        {/* Line */}
        <Path d={mkPath(data, min, max)} stroke={color} strokeWidth={2.5} fill="none" strokeLinejoin="round" />
        {/* Month labels */}
        {MONTHS.map((m, i) => (
          <SvgText
            key={m}
            x={(i / (MONTHS.length - 1)) * (W - 40) + 20}
            y={H - 4}
            fontSize={9}
            fill={Colors.textMuted}
            textAnchor="middle"
            fontFamily="Inter_400Regular"
          >
            {m}
          </SvgText>
        ))}
      </Svg>
    </View>
  );
}

export default function TrendChart() {
  return (
    <View>
      <Text style={styles.sectionTitle}>6-Month Soil Trends</Text>
      <MiniChart
        label="Nitrogen (N)"
        unit="kg/ha"
        data={N_DATA}
        color={Colors.primary}
        min={100}
        max={180}
      />
      <MiniChart
        label="Soil pH"
        unit="pH units"
        data={PH_DATA}
        color={Colors.info}
        min={5.5}
        max={7.0}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.lg,
    color: Colors.textDark,
    marginBottom: Spacing.md,
  },
  chartCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  chartLabel: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.md,
    color: Colors.textDark,
  },
  chartUnit: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  currentWrap: { alignItems: 'flex-end', gap: 4 },
  currentVal: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.xxl,
  },
  deltaBadge: {
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  deltaText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.xs,
  },
});
