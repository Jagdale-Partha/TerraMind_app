import React, { useState, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  SafeAreaView, Platform, ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import LeafletMap, { LeafletMapRef } from '../../components/LeafletMap';
import { Corner } from '../../utils/leafletHtml';
import { saveFarmData, setOnboardingComplete } from '../../utils/storage';
import { Colors, FontSize, Radius, Shadow, Spacing } from '../../constants/theme';

// Default farm center: Nashik, Maharashtra
const DEFAULT_LAT = 19.9975;
const DEFAULT_LNG = 73.7898;
const DEFAULT_ZOOM = 15;

export default function FarmSetup() {
  const [corners, setCorners] = useState<Corner[]>([]);
  const [area, setArea] = useState(0);
  const [saving, setSaving] = useState(false);
  const mapRef = useRef<LeafletMapRef>(null);

  const handleCornersChange = useCallback((newCorners: Corner[], newArea: number) => {
    setCorners([...newCorners]);
    setArea(newArea);
  }, []);

  const handleUndo = () => mapRef.current?.undo();
  const handleReset = () => {
    mapRef.current?.reset();
    setCorners([]);
    setArea(0);
  };

  const handleComplete = async () => {
    if (corners.length < 3) return;
    setSaving(true);
    await saveFarmData(corners, area);
    await setOnboardingComplete();
    router.replace('/(tabs)');
  };

  const canFinish = corners.length >= 3;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <LinearGradient
        colors={[Colors.primary, Colors.primaryDark]}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.white} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.step}>Step 2 of 2</Text>
          <Text style={styles.headerTitle}>Mark Your Farm</Text>
        </View>
        {/* Step dots */}
        <View style={styles.stepDots}>
          <View style={[styles.dot, styles.dotDone]} />
          <View style={[styles.dot, styles.dotActive]} />
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Instruction card */}
        <View style={[styles.instructionCard, Shadow.sm]}>
          <View style={styles.instructionIcon}>
            <Ionicons name="map-outline" size={22} color={Colors.primary} />
          </View>
          <View style={styles.instructionText}>
            <Text style={styles.instructionTitle}>Tap corners of your farm</Text>
            <Text style={styles.instructionSub}>
              Tap at least 3 points on the satellite map below to outline your farm boundary. The app will
              calculate the area and use it for NDVI mapping.
            </Text>
          </View>
        </View>

        {/* Map */}
        <View style={[styles.mapCard, Shadow.lg]}>
          <LeafletMap
            ref={mapRef}
            interactive
            corners={corners}
            ndviValue={72}
            centerLat={DEFAULT_LAT}
            centerLng={DEFAULT_LNG}
            zoom={DEFAULT_ZOOM}
            height={360}
            onCornersChange={handleCornersChange}
          />

          {/* Map controls overlay */}
          <View style={styles.mapControls}>
            <TouchableOpacity
              style={[styles.controlBtn, corners.length === 0 && styles.controlBtnDisabled]}
              onPress={handleUndo}
              disabled={corners.length === 0}
            >
              <Ionicons name="arrow-undo" size={16} color={corners.length === 0 ? Colors.textLight : Colors.primary} />
              <Text style={[styles.controlBtnText, corners.length === 0 && { color: Colors.textLight }]}>Undo</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.controlBtn, corners.length === 0 && styles.controlBtnDisabled]}
              onPress={handleReset}
              disabled={corners.length === 0}
            >
              <Ionicons name="refresh" size={16} color={corners.length === 0 ? Colors.textLight : Colors.danger} />
              <Text style={[styles.controlBtnText, corners.length === 0 && { color: Colors.textLight }, { color: corners.length > 0 ? Colors.danger : Colors.textLight }]}>Clear All</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Corner stats */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, Shadow.sm]}>
            <View style={[styles.statIcon, { backgroundColor: Colors.primaryLight }]}>
              <Ionicons name="pin" size={18} color={Colors.primary} />
            </View>
            <Text style={styles.statVal}>{corners.length}</Text>
            <Text style={styles.statLabel}>Corners placed</Text>
            <View style={styles.cornerDots}>
              {[0, 1, 2].map(i => (
                <View
                  key={i}
                  style={[styles.cornerDot, corners.length > i && styles.cornerDotFilled]}
                />
              ))}
              {corners.length > 3 && (
                <Text style={styles.extraCorners}>+{corners.length - 3}</Text>
              )}
            </View>
          </View>

          <View style={[styles.statCard, Shadow.sm]}>
            <View style={[styles.statIcon, { backgroundColor: canFinish ? Colors.primaryLight : Colors.borderLight }]}>
              <Ionicons name="resize" size={18} color={canFinish ? Colors.primary : Colors.textMuted} />
            </View>
            <Text style={[styles.statVal, !canFinish && { color: Colors.textMuted }]}>
              {canFinish ? area.toFixed(2) : '—'}
            </Text>
            <Text style={styles.statLabel}>Hectares</Text>
            {canFinish && (
              <Text style={styles.areaNote}>≈ {Math.round(area * 2.47)} acres</Text>
            )}
          </View>

          <View style={[styles.statCard, Shadow.sm]}>
            <View style={[styles.statIcon, { backgroundColor: canFinish ? '#ecfccb' : Colors.borderLight }]}>
              <Ionicons name="checkmark-circle" size={18} color={canFinish ? Colors.success : Colors.textMuted} />
            </View>
            <Text style={[styles.statVal, { color: canFinish ? Colors.success : Colors.textMuted }]}>
              {canFinish ? 'Ready' : `Need ${3 - corners.length}`}
            </Text>
            <Text style={styles.statLabel}>{canFinish ? 'Polygon set' : 'More corners'}</Text>
          </View>
        </View>

        {/* Location tip */}
        <View style={styles.tipRow}>
          <Ionicons name="information-circle-outline" size={15} color={Colors.primary} />
          <Text style={styles.tipText}>
            Use the satellite view to identify field edges, irrigation channels, and boundary roads.
          </Text>
        </View>

        {/* CTA */}
        <TouchableOpacity
          style={[styles.completeBtn, !canFinish && styles.completeBtnDisabled]}
          onPress={handleComplete}
          activeOpacity={0.85}
          disabled={!canFinish || saving}
        >
          <LinearGradient
            colors={canFinish ? ['#65a30d', '#84cc16'] : [Colors.border, Colors.border]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.completeBtnGrad}
          >
            <Ionicons
              name={saving ? 'hourglass-outline' : 'checkmark-circle-outline'}
              size={22}
              color={canFinish ? Colors.white : Colors.textMuted}
            />
            <Text style={[styles.completeBtnText, !canFinish && { color: Colors.textMuted }]}>
              {saving ? 'Saving Farm…' : canFinish ? 'Finish Setup & Open App' : `Place ${3 - corners.length} more corner(s)`}
            </Text>
          </LinearGradient>
        </TouchableOpacity>

        <Text style={styles.skipNote}>
          You can always re-scan and update corners later from the Scan Hub.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },

  header: {
    paddingTop: Platform.OS === 'android' ? 40 : 16,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerCenter: { flex: 1 },
  step: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs, color: 'rgba(255,255,255,0.75)',
  },
  headerTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.xl, color: Colors.white,
  },
  stepDots: { flexDirection: 'row', gap: 5 },
  dot: {
    width: 28, height: 6, borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  dotDone: { backgroundColor: 'rgba(255,255,255,0.6)' },
  dotActive: { backgroundColor: Colors.white },

  scroll: { flex: 1 },
  scrollContent: { padding: Spacing.md, paddingBottom: 40 },

  instructionCard: {
    flexDirection: 'row',
    backgroundColor: Colors.cardBg,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    gap: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  instructionIcon: {
    width: 40, height: 40, borderRadius: Radius.sm,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  instructionText: { flex: 1 },
  instructionTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.md, color: Colors.textDark, marginBottom: 4,
  },
  instructionSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.sm, color: Colors.textMuted, lineHeight: 19,
  },

  mapCard: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  mapControls: {
    flexDirection: 'row',
    gap: Spacing.sm,
    padding: Spacing.sm,
    backgroundColor: Colors.cardBg,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  controlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.sm,
    backgroundColor: Colors.borderLight,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  controlBtnDisabled: { opacity: 0.5 },
  controlBtnText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.sm, color: Colors.primary,
  },

  statsRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
  statCard: {
    flex: 1, backgroundColor: Colors.cardBg,
    borderRadius: Radius.md, padding: Spacing.sm,
    alignItems: 'center', gap: 4,
  },
  statIcon: {
    width: 36, height: 36, borderRadius: Radius.sm,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 4,
  },
  statVal: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.lg, color: Colors.textDark,
  },
  statLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs, color: Colors.textMuted, textAlign: 'center',
  },
  cornerDots: { flexDirection: 'row', gap: 4, marginTop: 4 },
  cornerDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: Colors.borderLight,
    borderWidth: 1, borderColor: Colors.border,
  },
  cornerDotFilled: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  extraCorners: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.xs, color: Colors.primary,
  },
  areaNote: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2,
  },

  tipRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    gap: 6, marginBottom: Spacing.md,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.sm, padding: Spacing.sm,
  },
  tipText: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs, color: Colors.primary,
    flex: 1, lineHeight: 18,
  },

  completeBtn: { borderRadius: Radius.md, overflow: 'hidden', marginBottom: Spacing.sm },
  completeBtnDisabled: { opacity: 0.85 },
  completeBtnGrad: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 10,
    paddingVertical: 16,
  },
  completeBtnText: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.lg, color: Colors.white,
  },
  skipNote: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs, color: Colors.textMuted,
    textAlign: 'center', lineHeight: 16,
  },
});
