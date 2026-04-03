import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Shadow, FontSize, Spacing } from '../constants/theme';

export interface DeltaRow {
  parameter: string;
  yours: string;
  ideal: string;
  status: 'optimal' | 'low' | 'high' | 'critical';
  unit?: string;
}

const STATUS_CONFIG = {
  optimal: { label: 'Optimal', color: Colors.success, icon: 'checkmark-circle' },
  low: { label: 'Low', color: Colors.warning, icon: 'arrow-down-circle' },
  high: { label: 'High', color: Colors.info, icon: 'arrow-up-circle' },
  critical: { label: 'Critical', color: Colors.danger, icon: 'alert-circle' },
};

const DEFAULT_DATA: DeltaRow[] = [
  { parameter: 'Nitrogen (N)', yours: '148', ideal: '200–250', status: 'low', unit: 'kg/ha' },
  { parameter: 'Phosphorus (P)', yours: '42', ideal: '30–50', status: 'optimal', unit: 'kg/ha' },
  { parameter: 'Potassium (K)', yours: '180', ideal: '150–200', status: 'optimal', unit: 'kg/ha' },
  { parameter: 'Soil pH', yours: '6.2', ideal: '6.0–7.0', status: 'optimal' },
  { parameter: 'Organic Matter', yours: '1.8%', ideal: '3–5%', status: 'low' },
  { parameter: 'Sulphur (S)', yours: '8', ideal: '10–20', status: 'low', unit: 'mg/kg' },
  { parameter: 'Zinc (Zn)', yours: '0.3', ideal: '0.6–0.9', status: 'critical', unit: 'mg/kg' },
];

interface Props {
  data?: DeltaRow[];
}

export default function DeltaTable({ data = DEFAULT_DATA }: Props) {
  return (
    <View style={[styles.card, Shadow.md]}>
      <Text style={styles.title}>Soil Parameter Analysis</Text>
      <Text style={styles.subtitle}>Your readings vs. ideal targets for Sugarcane</Text>

      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={[styles.headerCell, { flex: 2 }]}>Parameter</Text>
        <Text style={[styles.headerCell, { flex: 1, textAlign: 'center' }]}>Yours</Text>
        <Text style={[styles.headerCell, { flex: 1.5, textAlign: 'center' }]}>Ideal</Text>
        <Text style={[styles.headerCell, { flex: 1, textAlign: 'center' }]}>Status</Text>
      </View>

      {data.map((row, i) => {
        const cfg = STATUS_CONFIG[row.status];
        return (
          <View key={row.parameter} style={[styles.row, i % 2 === 0 && styles.rowAlt]}>
            <View style={{ flex: 2 }}>
              <Text style={styles.paramName}>{row.parameter}</Text>
              {row.unit && <Text style={styles.paramUnit}>{row.unit}</Text>}
            </View>
            <Text style={[styles.cell, { flex: 1, textAlign: 'center', color: Colors.textDark }]}>
              {row.yours}
            </Text>
            <Text style={[styles.cell, { flex: 1.5, textAlign: 'center' }]}>{row.ideal}</Text>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <View style={[styles.statusBadge, { backgroundColor: cfg.color + '18' }]}>
                <Ionicons name={cfg.icon as any} size={12} color={cfg.color} />
                <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
              </View>
            </View>
          </View>
        );
      })}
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
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.lg,
    color: Colors.textDark,
    marginBottom: 2,
  },
  subtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginBottom: Spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 8,
    backgroundColor: Colors.overlay,
    borderRadius: Radius.sm,
    marginBottom: 4,
  },
  headerCell: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.xs,
    color: Colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderRadius: Radius.xs,
  },
  rowAlt: {
    backgroundColor: Colors.borderLight,
  },
  paramName: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.sm,
    color: Colors.textDark,
  },
  paramUnit: {
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
    color: Colors.textMuted,
  },
  cell: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.full,
    paddingHorizontal: 7,
    paddingVertical: 3,
    gap: 3,
  },
  statusText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
  },
});
