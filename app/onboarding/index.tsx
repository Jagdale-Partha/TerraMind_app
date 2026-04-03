import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  SafeAreaView, Dimensions, Platform, ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { saveUserMode } from '../../utils/storage';
import { Colors, FontSize, Radius, Shadow, Spacing } from '../../constants/theme';

const { height: SCREEN_H } = Dimensions.get('window');

const FEATURES = [
  { icon: 'scan', label: 'Instant Soil Scan', desc: 'Bluetooth sensor reads NPK, pH & more in seconds' },
  { icon: 'leaf', label: 'AI Crop Advice', desc: 'RAG-powered recommendations tailored to your soil' },
  { icon: 'map', label: 'NDVI Farm Mapping', desc: 'Visualise vegetation health across your entire farm' },
];

export default function OnboardingWelcome() {
  const [loading, setLoading] = useState<'google' | 'guest' | null>(null);

  async function handleGoogle() {
    setLoading('google');
    await saveUserMode('google', 'Rajesh Kumar');
    router.push('/onboarding/farm-setup');
    setLoading(null);
  }

  async function handleGuest() {
    setLoading('guest');
    await saveUserMode('guest');
    router.push('/onboarding/farm-setup');
    setLoading(null);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Hero gradient */}
        <LinearGradient
          colors={['#166534', '#15803D', '#22C55E']}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={styles.hero}
        >
          {/* Abstract farm pattern overlay */}
          <View style={styles.patternRow}>
            {[0.15, 0.3, 0.45, 0.6, 0.75].map((op, i) => (
              <View key={i} style={[styles.patternStripe, { opacity: op }]} />
            ))}
          </View>

          {/* Logo */}
          <View style={styles.logoWrap}>
            <View style={styles.logoCircle}>
              <Text style={styles.logoEmoji}>🌱</Text>
            </View>
            <Text style={styles.logoText}>TerraMind</Text>
            <Text style={styles.tagline}>The Intelligent Soil Consultant</Text>
          </View>

          {/* Scan preview card */}
          <View style={styles.previewCard}>
            <View style={styles.previewRow}>
              <View style={styles.previewDot} />
              <Text style={styles.previewLabel}>Live Scan • Plot 4B, Nashik</Text>
            </View>
            <View style={styles.previewStats}>
              {[
                { k: 'N', v: '148', u: 'kg/ha', color: '#22C55E' },
                { k: 'pH', v: '6.2', u: '', color: '#84CC16' },
                { k: 'NDVI', v: '72', u: '%', color: '#22C55E' },
              ].map(s => (
                <View key={s.k} style={styles.previewStat}>
                  <Text style={[styles.previewStatVal, { color: s.color }]}>
                    {s.v}<Text style={styles.previewStatUnit}>{s.u}</Text>
                  </Text>
                  <Text style={styles.previewStatKey}>{s.k}</Text>
                </View>
              ))}
            </View>
          </View>
        </LinearGradient>

        {/* Body */}
        <View style={styles.body}>
          <Text style={styles.headline}>Know your soil,{'\n'}grow with confidence</Text>
          <Text style={styles.subhead}>
            AI-powered insights for every farmer. Set up your farm in 2 minutes.
          </Text>

          {/* Feature list */}
          <View style={styles.features}>
            {FEATURES.map(f => (
              <View key={f.label} style={styles.featureRow}>
                <View style={styles.featureIcon}>
                  <Ionicons name={f.icon as any} size={20} color={Colors.primary} />
                </View>
                <View style={styles.featureText}>
                  <Text style={styles.featureLabel}>{f.label}</Text>
                  <Text style={styles.featureDesc}>{f.desc}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* CTA buttons */}
          <TouchableOpacity
            style={[styles.btnGoogle, loading === 'google' && { opacity: 0.75 }]}
            onPress={handleGoogle}
            activeOpacity={0.85}
            disabled={!!loading}
          >
            <Text style={styles.googleG}>G</Text>
            <Text style={styles.btnGoogleText}>
              {loading === 'google' ? 'Signing in…' : 'Continue with Google'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btnGuest, loading === 'guest' && { opacity: 0.75 }]}
            onPress={handleGuest}
            activeOpacity={0.85}
            disabled={!!loading}
          >
            <Ionicons name="person-outline" size={18} color={Colors.primary} />
            <Text style={styles.btnGuestText}>
              {loading === 'guest' ? 'Loading…' : 'Continue as Guest'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.legal}>
            By continuing you agree to TerraMind's Terms of Service & Privacy Policy.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1 },

  hero: {
    minHeight: SCREEN_H * 0.42,
    paddingTop: Platform.OS === 'android' ? 40 : 20,
    paddingBottom: 32,
    paddingHorizontal: Spacing.lg,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  patternRow: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    flexDirection: 'row',
  },
  patternStripe: {
    flex: 1,
    backgroundColor: '#166534',
    marginHorizontal: 3,
    borderRadius: 999,
    transform: [{ rotate: '15deg' }, { scaleY: 2 }],
  },

  logoWrap: { alignItems: 'center', marginBottom: Spacing.lg },
  logoCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.35)',
  },
  logoEmoji: { fontSize: 40 },
  logoText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 32, color: Colors.white,
    letterSpacing: -0.5,
  },
  tagline: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },

  previewCard: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  previewRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  previewDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#22C55E' },
  previewLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.8)',
  },
  previewStats: { flexDirection: 'row', justifyContent: 'space-around' },
  previewStat: { alignItems: 'center' },
  previewStatVal: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.xl,
  },
  previewStatUnit: { fontSize: FontSize.xs },
  previewStatKey: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },

  body: { flex: 1, padding: Spacing.lg },
  headline: {
    fontFamily: 'Inter_700Bold',
    fontSize: 28, color: Colors.textDark,
    lineHeight: 36, marginBottom: Spacing.sm,
  },
  subhead: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.md,
    color: Colors.textMuted,
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },

  features: { marginBottom: Spacing.xl, gap: 14 },
  featureRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  featureIcon: {
    width: 42, height: 42, borderRadius: Radius.sm,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  featureText: { flex: 1, paddingTop: 2 },
  featureLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.md, color: Colors.textDark, marginBottom: 2,
  },
  featureDesc: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.sm, color: Colors.textMuted, lineHeight: 18,
  },

  btnGoogle: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, backgroundColor: Colors.white,
    borderRadius: Radius.md, paddingVertical: 15,
    marginBottom: Spacing.sm,
    ...Shadow.md,
  },
  googleG: {
    fontFamily: 'Inter_700Bold',
    fontSize: 18, color: '#4285F4',
  },
  btnGoogleText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.md, color: Colors.textDark,
  },
  btnGuest: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, borderRadius: Radius.md, paddingVertical: 14,
    borderWidth: 2, borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
    marginBottom: Spacing.lg,
  },
  btnGuestText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.md, color: Colors.primary,
  },
  legal: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs,
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 16,
  },
});
