import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { Colors, Radius, Shadow, FontSize, Spacing } from '../constants/theme';

const SIZE = 120;
const STROKE = 10;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

interface Props {
  value?: number; // 0–100
}

export default function NDVIGauge({ value = 72 }: Props) {
  const animProg = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animProg, {
      toValue: value / 100,
      duration: 1200,
      useNativeDriver: false,
    }).start();
  }, [value]);

  const strokeDash = animProg.interpolate({
    inputRange: [0, 1],
    outputRange: [0, CIRCUMFERENCE],
  });

  const health =
    value >= 80 ? { label: 'Excellent', color: Colors.success } :
    value >= 60 ? { label: 'Good', color: Colors.primary } :
    value >= 40 ? { label: 'Moderate', color: Colors.warning } :
    { label: 'Poor', color: Colors.danger };

  return (
    <View style={[styles.card, Shadow.md]}>
      <Text style={styles.title}>NDVI Index</Text>
      <Text style={styles.subtitle}>Vegetation health</Text>
      <View style={styles.gaugeWrap}>
        <Svg width={SIZE} height={SIZE}>
          <Defs>
            <LinearGradient id="ndviGrad" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor={Colors.primaryMedium} />
              <Stop offset="100%" stopColor={Colors.primary} />
            </LinearGradient>
          </Defs>
          {/* Background track */}
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke={Colors.border}
            strokeWidth={STROKE}
            fill="none"
          />
          {/* Progress */}
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke="url(#ndviGrad)"
            strokeWidth={STROKE}
            fill="none"
            strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
            strokeDashoffset={CIRCUMFERENCE - (value / 100) * CIRCUMFERENCE}
            strokeLinecap="round"
            rotation="-90"
            origin={`${SIZE / 2}, ${SIZE / 2}`}
          />
        </Svg>
        <View style={styles.center}>
          <Text style={[styles.value, { color: health.color }]}>{value}</Text>
          <Text style={styles.pct}>/ 100</Text>
        </View>
      </View>
      <View style={[styles.badge, { backgroundColor: health.color + '20' }]}>
        <View style={[styles.dot, { backgroundColor: health.color }]} />
        <Text style={[styles.badgeText, { color: health.color }]}>{health.label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    flex: 1,
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.md,
    color: Colors.textDark,
    alignSelf: 'flex-start',
  },
  subtitle: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    alignSelf: 'flex-start',
    marginBottom: Spacing.sm,
  },
  gaugeWrap: {
    position: 'relative',
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
  },
  value: {
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    lineHeight: 32,
  },
  pct: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: Spacing.sm,
    gap: 6,
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  badgeText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.xs,
  },
});
