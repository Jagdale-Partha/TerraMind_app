import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import TrendChart from '../../components/TrendChart';
import YieldPrediction from '../../components/YieldPrediction';
import { Colors, Radius, Shadow, FontSize, Spacing } from '../../constants/theme';

const HISTORY = [
  { id: '1', date: 'Mar 25, 2025', crop: 'Sugarcane', score: 72, status: 'Analysed' },
  { id: '2', date: 'Jan 10, 2025', crop: 'Wheat', score: 88, status: 'Analysed' },
  { id: '3', date: 'Oct 02, 2024', crop: 'Sugarcane', score: 65, status: 'Analysed' },
  { id: '4', date: 'Jul 18, 2024', crop: 'Soybean', score: 91, status: 'Archived' },
  { id: '5', date: 'Apr 04, 2024', crop: 'Cotton', score: 58, status: 'Analysed' },
];

const STATS = [
  { icon: 'scan-outline', label: 'Total Scans', value: '5' },
  { icon: 'trophy-outline', label: 'Best Score', value: '91%' },
  { icon: 'trending-up-outline', label: 'Avg Yield Lift', value: '+18%' },
  { icon: 'time-outline', label: 'Last Scan', value: '9d ago' },
];

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 80 ? Colors.success : score >= 60 ? Colors.primary : Colors.warning;
  return (
    <View style={[styles.scoreBadge, { backgroundColor: color + '20' }]}>
      <Text style={[styles.scoreText, { color }]}>{score}%</Text>
    </View>
  );
}

export default function FarmJournal() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile header */}
        <LinearGradient
          colors={[Colors.primary, Colors.primaryDark]}
          style={styles.header}
        >
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>RK</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>Rajesh Kumar</Text>
              <View style={styles.locationRow}>
                <Ionicons name="location-outline" size={13} color="rgba(255,255,255,0.8)" />
                <Text style={styles.locationText}>Nashik, Maharashtra · Plot 4B</Text>
              </View>
              <View style={styles.memberRow}>
                <Ionicons name="leaf-outline" size={12} color={Colors.primaryLight} />
                <Text style={styles.memberText}>TerraMind Pro · Since 2024</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.editBtn}>
              <Ionicons name="pencil-outline" size={18} color={Colors.white} />
            </TouchableOpacity>
          </View>

          {/* Stats row */}
          <View style={styles.statsRow}>
            {STATS.map(s => (
              <View key={s.label} style={styles.statItem}>
                <Ionicons name={s.icon as any} size={18} color="rgba(255,255,255,0.7)" />
                <Text style={styles.statValue}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>

        <View style={styles.body}>
          <TrendChart />
          <YieldPrediction />

          {/* History */}
          <Text style={styles.sectionTitle}>Scan History</Text>
          {HISTORY.map(entry => (
            <View key={entry.id} style={[styles.historyCard, Shadow.sm]}>
              <View style={[styles.historyAccent, {
                backgroundColor: entry.score >= 80 ? Colors.success : entry.score >= 60 ? Colors.primary : Colors.warning
              }]} />
              <View style={styles.historyContent}>
                <View style={styles.historyTop}>
                  <View>
                    <Text style={styles.historyCrop}>🌾 {entry.crop}</Text>
                    <Text style={styles.historyDate}>
                      <Ionicons name="calendar-outline" size={12} color={Colors.textMuted} /> {entry.date}
                    </Text>
                  </View>
                  <ScoreBadge score={entry.score} />
                </View>
                <View style={styles.historyFooter}>
                  <View style={[styles.statusPill, {
                    backgroundColor: entry.status === 'Analysed' ? Colors.primaryLight : Colors.borderLight
                  }]}>
                    <Text style={[styles.statusPillText, {
                      color: entry.status === 'Analysed' ? Colors.primary : Colors.textMuted
                    }]}>{entry.status}</Text>
                  </View>
                  <TouchableOpacity style={styles.viewBtn} activeOpacity={0.75}>
                    <Text style={styles.viewBtnText}>View Result</Text>
                    <Ionicons name="arrow-forward" size={14} color={Colors.primary} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}

          {/* Load more */}
          <TouchableOpacity style={styles.loadMore} activeOpacity={0.7}>
            <Ionicons name="refresh-outline" size={16} color={Colors.primary} />
            <Text style={styles.loadMoreText}>Load older records</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingTop: Platform.OS === 'android' ? 40 : 16,
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.md,
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
  },
  avatarText: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.xl,
    color: Colors.white,
  },
  profileInfo: { flex: 1 },
  profileName: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.xl,
    color: Colors.white,
    marginBottom: 4,
  },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  locationText: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.85)',
  },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  memberText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.xs,
    color: Colors.primaryLight,
  },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: Radius.md,
    padding: Spacing.sm,
  },
  statItem: { flex: 1, alignItems: 'center', gap: 3 },
  statValue: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.lg,
    color: Colors.white,
  },
  statLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
  },
  body: { padding: Spacing.md },
  sectionTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.lg,
    color: Colors.textDark,
    marginBottom: Spacing.md,
  },
  historyCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: Radius.md,
    marginBottom: Spacing.sm,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  historyAccent: { width: 5 },
  historyContent: { flex: 1, padding: Spacing.md },
  historyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  historyCrop: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.md,
    color: Colors.textDark,
    marginBottom: 2,
  },
  historyDate: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  scoreBadge: {
    borderRadius: Radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  scoreText: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.md,
  },
  historyFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusPill: {
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusPillText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.xs,
  },
  viewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.full,
  },
  viewBtnText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.xs,
    color: Colors.primary,
  },
  loadMore: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.xl,
  },
  loadMoreText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
});
