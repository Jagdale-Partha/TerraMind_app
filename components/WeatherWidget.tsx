import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Shadow, Spacing, FontSize } from '../constants/theme';

const DAYS = [
  { day: 'Mon', icon: 'sunny-outline', high: 28, low: 18, rain: 0 },
  { day: 'Tue', icon: 'partly-sunny-outline', high: 26, low: 17, rain: 20 },
  { day: 'Wed', icon: 'rainy-outline', high: 22, low: 15, rain: 80 },
  { day: 'Thu', icon: 'rainy-outline', high: 20, low: 14, rain: 75 },
  { day: 'Fri', icon: 'cloudy-outline', high: 24, low: 16, rain: 30 },
  { day: 'Sat', icon: 'partly-sunny-outline', high: 27, low: 18, rain: 10 },
  { day: 'Sun', icon: 'sunny-outline', high: 30, low: 19, rain: 0 },
];

export default function WeatherWidget() {
  const today = DAYS[0];
  return (
    <View style={[styles.card, Shadow.md]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.location}>
            <Ionicons name="location-outline" size={13} color={Colors.primary} /> Nashik, Maharashtra
          </Text>
          <Text style={styles.title}>Weather Forecast</Text>
        </View>
        <View style={styles.todayBadge}>
          <Ionicons name={today.icon as any} size={28} color={Colors.primary} />
          <Text style={styles.todayTemp}>{today.high}°C</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll}>
        {DAYS.map((d, i) => (
          <View key={d.day} style={[styles.dayCard, i === 0 && styles.dayCardActive]}>
            <Text style={[styles.dayLabel, i === 0 && styles.dayLabelActive]}>{d.day}</Text>
            <Ionicons name={d.icon as any} size={20} color={i === 0 ? Colors.white : Colors.primary} />
            <Text style={[styles.dayTemp, i === 0 && styles.dayTempActive]}>{d.high}°</Text>
            {d.rain > 0 && (
              <View style={styles.rainRow}>
                <Ionicons name="water-outline" size={10} color={i === 0 ? '#bfe' : Colors.info} />
                <Text style={[styles.rainLabel, i === 0 && { color: '#bfe' }]}>{d.rain}%</Text>
              </View>
            )}
          </View>
        ))}
      </ScrollView>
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
    marginBottom: Spacing.md,
  },
  location: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginBottom: 2,
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.lg,
    color: Colors.textDark,
  },
  todayBadge: {
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  todayTemp: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.md,
    color: Colors.primary,
    marginTop: 2,
  },
  scroll: { marginHorizontal: -4 },
  dayCard: {
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: Radius.sm,
    marginHorizontal: 4,
    backgroundColor: Colors.background,
    minWidth: 58,
    gap: 4,
  },
  dayCardActive: {
    backgroundColor: Colors.primary,
  },
  dayLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  dayLabelActive: { color: Colors.white },
  dayTemp: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.md,
    color: Colors.textDark,
  },
  dayTempActive: { color: Colors.white },
  rainRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  rainLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 9,
    color: Colors.info,
  },
});
