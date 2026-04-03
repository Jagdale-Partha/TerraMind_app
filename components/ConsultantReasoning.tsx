import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Shadow, FontSize, Spacing } from '../constants/theme';

const TEXT = `Based on your current soil readings, your Sugarcane crop is facing a primary nitrogen deficiency (148 kg/ha vs. the ideal 200–250 kg/ha). This is the most significant limiting factor for achieving optimal yields.

The soil pH of 6.2 is within the acceptable range for Sugarcane, creating a good foundation. However, the very low Zinc at 0.3 mg/kg (critical threshold) will inhibit enzyme activity and stunt cane elongation if not addressed before planting.

The recommended Urea + ZnSO₄ combination is scientifically validated for red laterite soils in your region. Split the Urea application — 40% at planting and 60% at grand growth stage — to minimise volatilisation losses that typically reach 30% in rain-fed conditions.`;

export default function ConsultantReasoning() {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={[styles.card, Shadow.md]}>
      <View style={styles.header}>
        <View style={styles.avatarWrap}>
          <Text style={styles.avatarEmoji}>🌿</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.name}>TerraMind AI Consultant</Text>
          <View style={styles.onlineRow}>
            <View style={styles.dot} />
            <Text style={styles.onlineText}>RAG-Powered · Updated just now</Text>
          </View>
        </View>
      </View>

      <View style={styles.divider} />

      <Text style={styles.heading}>Consultant's Reasoning</Text>
      <Text style={styles.body} numberOfLines={expanded ? undefined : 4}>
        {TEXT}
      </Text>

      <TouchableOpacity style={styles.toggle} onPress={() => setExpanded(!expanded)} activeOpacity={0.7}>
        <Text style={styles.toggleLabel}>{expanded ? 'Show less' : 'Read full analysis'}</Text>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={14}
          color={Colors.primary}
        />
      </TouchableOpacity>

      <View style={styles.sourceRow}>
        <Ionicons name="library-outline" size={12} color={Colors.textMuted} />
        <Text style={styles.sourceText}>Sources: ICAR Bulletin 2024, Maharashtra KVK Data</Text>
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
    borderWidth: 1,
    borderColor: Colors.primaryLight,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: Spacing.md,
  },
  avatarWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: { fontSize: 24 },
  headerText: { flex: 1 },
  name: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.md,
    color: Colors.textDark,
  },
  onlineRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.success,
  },
  onlineText: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginBottom: Spacing.md,
  },
  heading: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.md,
    color: Colors.primary,
    marginBottom: Spacing.sm,
  },
  body: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.sm,
    color: Colors.textDark,
    lineHeight: 22,
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: Spacing.sm,
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  toggleLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  sourceText: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    fontStyle: 'italic',
  },
});
