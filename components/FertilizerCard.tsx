import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Shadow, FontSize, Spacing } from '../constants/theme';

export interface FertilizerData {
  name: string;
  shortName: string;
  amount: string;
  cost: string;
  color: string;
  reason: string;
  icon: string;
}

interface Props {
  data: FertilizerData;
  index: number;
}

export default function FertilizerCard({ data, index }: Props) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={[styles.card, Shadow.sm, { borderLeftColor: data.color, borderLeftWidth: 4 }]}>
      <View style={styles.header}>
        <View style={[styles.iconBadge, { backgroundColor: data.color + '20' }]}>
          <Text style={styles.iconText}>{data.icon}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{data.name}</Text>
          <Text style={styles.shortName}>{data.shortName}</Text>
        </View>
        <View style={styles.right}>
          <View style={styles.amountBox}>
            <Text style={[styles.amount, { color: data.color }]}>{data.amount}</Text>
            <Text style={styles.amountLabel}>kg/ha</Text>
          </View>
          <Text style={styles.cost}>{data.cost}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.whyRow}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}
      >
        <Ionicons name="information-circle-outline" size={14} color={Colors.primary} />
        <Text style={styles.whyLabel}>Why this works?</Text>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={14}
          color={Colors.textMuted}
          style={{ marginLeft: 'auto' }}
        />
      </TouchableOpacity>

      {expanded && (
        <View style={[styles.reasonBox, { backgroundColor: data.color + '0D' }]}>
          <Text style={styles.reasonText}>{data.reason}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: { fontSize: 22 },
  info: { flex: 1 },
  name: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.md,
    color: Colors.textDark,
  },
  shortName: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  right: { alignItems: 'flex-end' },
  amountBox: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
  amount: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.xl,
  },
  amountLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  cost: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginTop: 2,
  },
  whyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  whyLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  reasonBox: {
    marginTop: Spacing.sm,
    borderRadius: Radius.sm,
    padding: Spacing.sm,
  },
  reasonText: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.sm,
    color: Colors.textDark,
    lineHeight: 20,
  },
});
