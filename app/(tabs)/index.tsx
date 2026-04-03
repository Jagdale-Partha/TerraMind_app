import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Platform, Dimensions, Animated, Easing,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import LeafletMap from '../../components/LeafletMap';
import { Colors, Radius, Shadow, FontSize, Spacing } from '../../constants/theme';
import { getFarmCorners, getFarmArea } from '../../utils/storage';
import { Corner } from '../../utils/leafletHtml';

const TABS = ['Device Scan', 'Upload Report', 'Field Context'];

const STEPS = [
  { icon: 'bluetooth', label: 'Connect Device', desc: 'Pair your TerraMind sensor via Bluetooth' },
  { icon: 'options', label: 'Calibrate', desc: 'Place probe in calibration solution' },
  { icon: 'flask', label: 'Soil Scan', desc: 'Insert probe 15 cm into moist soil' },
];

// ── Animated pulsing ring ────────────────────────────────────────────────────
function PulseRing({ color }: { color: string }) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.55, duration: 900, useNativeDriver: true, easing: Easing.out(Easing.ease) }),
          Animated.timing(scale, { toValue: 1, duration: 700, useNativeDriver: true, easing: Easing.in(Easing.ease) }),
        ]),
        Animated.sequence([
          Animated.timing(opacity, { toValue: 0, duration: 900, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.7, duration: 700, useNativeDriver: true }),
        ]),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  return (
    <Animated.View style={[
      tabStyles.pulseRing,
      { borderColor: color, transform: [{ scale }], opacity },
    ]} />
  );
}

// ── Animated progress bar ────────────────────────────────────────────────────
function AnimatedBar({ targetPct, color }: { targetPct: number; color: string }) {
  const width = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(width, {
      toValue: targetPct,
      duration: 1400,
      delay: 200,
      useNativeDriver: false,
      easing: Easing.out(Easing.cubic),
    }).start();
  }, []);
  return (
    <Animated.View style={[
      tabStyles.soilSensingBarFill,
      { backgroundColor: color, width: width.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) },
    ]} />
  );
}

// ── Calibration Card (black or white) ────────────────────────────────────────
function CalibrationCard({
  type,
  onAccept,
}: {
  type: 'black' | 'white';
  onAccept: () => void;
}) {
  const isBlack = type === 'black';
  const accent = isBlack ? '#1F2937' : '#F59E0B';
  const bgGrad: [string, string] = isBlack
    ? ['#111827', '#374151']
    : ['#FFFBEB', '#FEF3C7'];
  const textColor = isBlack ? Colors.white : '#92400E';
  const subColor = isBlack ? 'rgba(255,255,255,0.65)' : '#B45309';
  const iconName = isBlack ? 'moon' : 'sunny';
  const title = isBlack ? 'Black Reference Calibration' : 'White Reference Calibration';
  const instruction = isBlack
    ? 'Cover the sensor completely to block all light. Hold still for 3 seconds.'
    : 'Place the white reference tile flat under the sensor. Hold still for 3 seconds.';

  return (
    <View style={[tabStyles.calibCard, Shadow.md]}>
      <LinearGradient colors={bgGrad} style={tabStyles.calibGrad}>
        {/* animated ring + icon */}
        <View style={tabStyles.calibIconWrap}>
          <PulseRing color={accent} />
          <View style={[tabStyles.calibIconCircle, { backgroundColor: accent }]}>
            <Ionicons name={iconName as any} size={28} color={isBlack ? Colors.white : '#FFFBEB'} />
          </View>
        </View>

        <Text style={[tabStyles.calibTitle, { color: textColor }]}>{title}</Text>
        <Text style={[tabStyles.calibInstr, { color: subColor }]}>{instruction}</Text>

        {/* live waveform dots */}
        <View style={tabStyles.waveRow}>
          {Array.from({ length: 12 }).map((_, i) => (
            <WaveDot key={i} index={i} color={accent} />
          ))}
        </View>

        <Text style={[tabStyles.calibReady, { color: subColor }]}>Sensor reading…</Text>

        <TouchableOpacity
          style={[tabStyles.acceptBtn, { backgroundColor: accent }]}
          onPress={onAccept}
          activeOpacity={0.82}
        >
          <Ionicons name="checkmark-circle" size={20} color={Colors.white} />
          <Text style={tabStyles.acceptBtnText}>Accept {isBlack ? 'Black' : 'White'} Calibration</Text>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );
}

// ── Animated wave dot ─────────────────────────────────────────────────────────
function WaveDot({ index, color }: { index: number; color: string }) {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(index * 80),
        Animated.timing(y, { toValue: -10, duration: 380, useNativeDriver: true, easing: Easing.out(Easing.sin) }),
        Animated.timing(y, { toValue: 0, duration: 380, useNativeDriver: true, easing: Easing.in(Easing.sin) }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);
  return (
    <Animated.View style={[
      tabStyles.waveDot,
      { backgroundColor: color, transform: [{ translateY: y }] },
    ]} />
  );
}

// ── Soil Sensing Card ─────────────────────────────────────────────────────────
function SoilSensingCard() {
  const [phase, setPhase] = useState<'sensing' | 'done'>('sensing');
  const spinAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // spinning ring
    Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
        easing: Easing.linear,
      })
    ).start();

    // progress 0→100 over 4 s then show results
    Animated.timing(progressAnim, {
      toValue: 100,
      duration: 4000,
      useNativeDriver: false,
      easing: Easing.out(Easing.cubic),
    }).start(() => setPhase('done'));
  }, []);

  const spin = spinAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  const READINGS = [
    { label: 'Nitrogen (N)', value: '124 mg/kg', pct: 62, color: '#22C55E' },
    { label: 'Phosphorus (P)', value: '41 mg/kg', pct: 82, color: '#3B82F6' },
    { label: 'Potassium (K)', value: '198 mg/kg', pct: 88, color: '#A855F7' },
    { label: 'Soil pH', value: '6.8', pct: 90, color: '#F59E0B' },
    { label: 'Moisture', value: '34%', pct: 68, color: '#06B6D4' },
    { label: 'Organic Carbon', value: '1.2%', pct: 48, color: '#EC4899' },
  ];

  return (
    <View style={[tabStyles.calibCard, Shadow.md]}>
      <LinearGradient colors={['#0F2818', '#15803D']} style={tabStyles.calibGrad}>
        {phase === 'sensing' ? (
          <>
            {/* spinning sensor animation */}
            <View style={tabStyles.sensorBowl}>
              <Animated.View style={[tabStyles.spinRing, { transform: [{ rotate: spin }] }]} />
              <View style={tabStyles.sensorCore}>
                <Ionicons name="flask" size={30} color={Colors.white} />
              </View>
            </View>

            <Text style={tabStyles.ssSensingTitle}>Soil Sensing in Progress</Text>
            <Text style={tabStyles.ssSensingDesc}>
              Keep probe inserted 15 cm deep · Do not move
            </Text>

            {/* animated progress */}
            <View style={tabStyles.ssProgressWrap}>
              <Animated.View style={[
                tabStyles.ssProgressFill,
                {
                  width: progressAnim.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%'],
                  }),
                }
              ]} />
            </View>
            <Animated.Text style={tabStyles.ssProgressPct}>
              {progressAnim.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
              })}
            </Animated.Text>

            {/* live wave */}
            <View style={[tabStyles.waveRow, { marginTop: Spacing.md }]}>
              {Array.from({ length: 12 }).map((_, i) => (
                <WaveDot key={i} index={i} color="#22C55E" />
              ))}
            </View>
          </>
        ) : (
          <>
            <View style={tabStyles.ssResultHeader}>
              <View style={tabStyles.ssCheckCircle}>
                <Ionicons name="checkmark" size={24} color={Colors.white} />
              </View>
              <Text style={tabStyles.ssResultTitle}>Soil Scan Complete</Text>
            </View>

            <View style={tabStyles.ssReadings}>
              {READINGS.map((r) => (
                <View key={r.label} style={tabStyles.ssReadingRow}>
                  <View style={tabStyles.ssReadingMeta}>
                    <Text style={tabStyles.ssReadingLabel}>{r.label}</Text>
                    <Text style={[tabStyles.ssReadingValue, { color: r.color }]}>{r.value}</Text>
                  </View>
                  <View style={tabStyles.ssBarTrack}>
                    <AnimatedBar targetPct={r.pct} color={r.color} />
                  </View>
                </View>
              ))}
            </View>

            <TouchableOpacity style={tabStyles.ssAnalyzeBtn} activeOpacity={0.85}>
              <LinearGradient
                colors={['#22C55E', '#15803D']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={tabStyles.ssAnalyzeGrad}
              >
                <Ionicons name="analytics" size={20} color={Colors.white} />
                <Text style={tabStyles.ssAnalyzeText}>Analyse & Get Prescription</Text>
              </LinearGradient>
            </TouchableOpacity>
          </>
        )}
      </LinearGradient>
    </View>
  );
}

// ── Main Device Scan Tab ──────────────────────────────────────────────────────
type ScanPhase = 'idle' | 'black_cal' | 'white_cal' | 'sensing';

function DeviceScanTab() {
  const [activeStep, setActiveStep] = useState(0);
  const [phase, setPhase] = useState<ScanPhase>('idle');

  const handleScan = () => {
    setPhase('black_cal');
    setActiveStep(1);
  };

  return (
    <View style={tabStyles.container}>
      {STEPS.map((step, i) => (
        <View key={step.label} style={tabStyles.stepRow}>
          <TouchableOpacity
            style={[
              tabStyles.stepCircle,
              i < activeStep && tabStyles.stepDone,
              i === activeStep && tabStyles.stepActive,
            ]}
            onPress={() => setActiveStep(i)}
          >
            {i < activeStep ? (
              <Ionicons name="checkmark" size={16} color={Colors.white} />
            ) : (
              <Ionicons name={step.icon as any} size={18} color={i === activeStep ? Colors.white : Colors.textMuted} />
            )}
          </TouchableOpacity>
          {i < STEPS.length - 1 && (
            <View style={[tabStyles.connector, i < activeStep && tabStyles.connectorDone]} />
          )}
          <View style={tabStyles.stepInfo}>
            <Text style={[tabStyles.stepLabel, i === activeStep && { color: Colors.primary }]}>{step.label}</Text>
            <Text style={tabStyles.stepDesc}>{step.desc}</Text>
          </View>
        </View>
      ))}

      {phase === 'idle' && (
        <TouchableOpacity style={tabStyles.scanBtn} onPress={handleScan} activeOpacity={0.85}>
          <LinearGradient
            colors={['#15803D', '#22C55E']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={tabStyles.scanGrad}
          >
            <Ionicons name="scan" size={24} color={Colors.white} />
            <Text style={tabStyles.scanBtnText}>Start Bluetooth Scan</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}

      {phase === 'black_cal' && (
        <CalibrationCard
          type="black"
          onAccept={() => setPhase('white_cal')}
        />
      )}

      {phase === 'white_cal' && (
        <CalibrationCard
          type="white"
          onAccept={() => { setPhase('sensing'); setActiveStep(2); }}
        />
      )}

      {phase === 'sensing' && <SoilSensingCard />}
    </View>
  );
}

function UploadTab() {
  return (
    <View style={tabStyles.container}>
      <TouchableOpacity style={tabStyles.dropZone} activeOpacity={0.7}>
        <View style={tabStyles.dropIcon}>
          <Ionicons name="cloud-upload-outline" size={40} color={Colors.primary} />
        </View>
        <Text style={tabStyles.dropTitle}>Drop lab report here</Text>
        <Text style={tabStyles.dropSub}>PDF, JPG, PNG — up to 25 MB</Text>
        <View style={tabStyles.browseBtn}>
          <Text style={tabStyles.browseBtnText}>Browse Files</Text>
        </View>
      </TouchableOpacity>

      <Text style={tabStyles.recentLabel}>Recent Uploads</Text>
      {['SoilReport_Mar25.pdf', 'LabResult_Jan25.pdf'].map(f => (
        <View key={f} style={tabStyles.fileRow}>
          <Ionicons name="document-text-outline" size={20} color={Colors.primary} />
          <Text style={tabStyles.fileName}>{f}</Text>
          <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
        </View>
      ))}
    </View>
  );
}

function FieldContextTab() {
  const crops = ['Sugarcane', 'Wheat', 'Rice', 'Cotton', 'Soybean', 'Maize'];
  const [selected, setSelected] = useState('Sugarcane');

  return (
    <View style={tabStyles.container}>
      <View style={tabStyles.fieldGroup}>
        <Text style={tabStyles.fieldLabel}>Farm Location</Text>
        <View style={tabStyles.fieldInput}>
          <Ionicons name="location-outline" size={16} color={Colors.primary} />
          <Text style={tabStyles.fieldValue}>Nashik, Maharashtra — Plot 4B</Text>
          <Ionicons name="chevron-forward" size={14} color={Colors.textMuted} />
        </View>
      </View>
      <View style={tabStyles.fieldGroup}>
        <Text style={tabStyles.fieldLabel}>Field Size</Text>
        <View style={tabStyles.fieldInput}>
          <Ionicons name="resize-outline" size={16} color={Colors.primary} />
          <Text style={tabStyles.fieldValue}>3.2 hectares</Text>
        </View>
      </View>
      <View style={tabStyles.fieldGroup}>
        <Text style={tabStyles.fieldLabel}>Target Crop</Text>
        <View style={tabStyles.cropGrid}>
          {crops.map(c => (
            <TouchableOpacity
              key={c}
              style={[tabStyles.cropChip, c === selected && tabStyles.cropChipActive]}
              onPress={() => setSelected(c)}
            >
              <Text style={[tabStyles.cropChipText, c === selected && { color: Colors.white }]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <View style={tabStyles.fieldGroup}>
        <Text style={tabStyles.fieldLabel}>Soil Type</Text>
        <View style={tabStyles.fieldInput}>
          <Ionicons name="layers-outline" size={16} color={Colors.primary} />
          <Text style={tabStyles.fieldValue}>Red Laterite</Text>
        </View>
      </View>
    </View>
  );
}

const CROPS = ['Sugarcane', 'Wheat', 'Rice', 'Cotton', 'Soybean', 'Maize'];
const NDVI_VALUE = 72;

export default function ScanHub() {
  const [activeTab, setActiveTab] = useState(0);
  const [farmCorners, setFarmCorners] = useState<Corner[]>([]);
  const [farmArea, setFarmArea] = useState(0);
  const [targetCrop, setTargetCrop] = useState('Sugarcane');
  const [isAnalysing, setIsAnalysing] = useState(false);

  useEffect(() => {
    async function loadFarm() {
      const c = await getFarmCorners();
      const a = await getFarmArea();
      setFarmCorners(c);
      setFarmArea(a);
    }
    loadFarm();
  }, []);

  const ndviHealthLabel =
    NDVI_VALUE >= 70 ? 'Good' : NDVI_VALUE >= 50 ? 'Moderate' : 'Poor';
  const ndviColor =
    NDVI_VALUE >= 70 ? Colors.success : NDVI_VALUE >= 50 ? Colors.warning : Colors.danger;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient
          colors={[Colors.primary, Colors.primaryDark]}
          style={styles.headerGrad}
        >
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.greeting}>Good morning 👋</Text>
              <Text style={styles.headerTitle}>Input & Scanning Hub</Text>
            </View>
            <TouchableOpacity style={styles.notifBtn}>
              <Ionicons name="notifications-outline" size={22} color={Colors.white} />
            </TouchableOpacity>
          </View>
        </LinearGradient>

        <View style={styles.body}>
          {/* Sub-tab bar */}
          <View style={styles.subTabBar}>
            {TABS.map((t, i) => (
              <TouchableOpacity
                key={t}
                style={[styles.subTab, activeTab === i && styles.subTabActive]}
                onPress={() => setActiveTab(i)}
              >
                <Text style={[styles.subTabText, activeTab === i && styles.subTabTextActive]}>
                  {t}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Active tab */}
          <View style={[styles.tabContent, Shadow.sm]}>
            {activeTab === 0 && <DeviceScanTab />}
            {activeTab === 1 && <UploadTab />}
            {activeTab === 2 && <FieldContextTab />}
          </View>

          {/* ── Target Crop Selector ─────────────────────────────── */}
          <View style={[styles.cropSelectorCard, Shadow.sm]}>
            <View style={styles.cropSelectorHeader}>
              <Ionicons name="leaf" size={16} color={Colors.primary} />
              <Text style={styles.cropSelectorTitle}>Target Crop</Text>
              <View style={[styles.cropActivePill]}>
                <Text style={styles.cropActivePillText}>{targetCrop}</Text>
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.cropScroll}>
              {CROPS.map(c => (
                <TouchableOpacity
                  key={c}
                  style={[styles.cropChip, c === targetCrop && styles.cropChipActive]}
                  onPress={() => setTargetCrop(c)}
                >
                  <Text style={[styles.cropChipText, c === targetCrop && styles.cropChipTextActive]}>{c}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* ── Universal Analyse Button ─────────────────────────── */}
          <TouchableOpacity
            style={[styles.analyseBtn, isAnalysing && styles.analyseBtnActive]}
            onPress={() => {
              setIsAnalysing(true);
              setTimeout(() => { setIsAnalysing(false); router.push('/(tabs)/analysis'); }, 1800);
            }}
            activeOpacity={0.85}
            disabled={isAnalysing}
          >
            <LinearGradient
              colors={isAnalysing ? ['#166534', '#15803D'] : ['#15803D', '#22C55E']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.analyseBtnGrad}
            >
              <Ionicons name={isAnalysing ? 'pulse-outline' : 'analytics-outline'} size={22} color={Colors.white} />
              <View>
                <Text style={styles.analyseBtnText}>
                  {isAnalysing ? 'Analysing…' : 'Analyse for ' + targetCrop}
                </Text>
                {!isAnalysing && (
                  <Text style={styles.analyseBtnSub}>AI recommendations + NDVI + irrigation report</Text>
                )}
              </View>
              {!isAnalysing && <Ionicons name="arrow-forward" size={18} color="rgba(255,255,255,0.7)" style={{ marginLeft: 'auto' }} />}
            </LinearGradient>
          </TouchableOpacity>

          {/* NDVI Farm Map Card */}
          <View style={[styles.mapCard, Shadow.md]}>
            {/* Card header */}
            <View style={styles.mapCardHeader}>
              <View>
                <Text style={styles.mapCardTitle}>Farm NDVI Map</Text>
                <Text style={styles.mapCardSub}>
                  {farmCorners.length >= 3
                    ? `${farmArea.toFixed(1)} ha · ${farmCorners.length} corners`
                    : 'Set farm corners to see your boundary'}
                </Text>
              </View>
              <View style={styles.mapHeaderRight}>
                <View style={[styles.ndviPill, { backgroundColor: ndviColor + '18' }]}>
                  <View style={[styles.ndviDot, { backgroundColor: ndviColor }]} />
                  <Text style={[styles.ndviPillVal, { color: ndviColor }]}>{NDVI_VALUE}</Text>
                  <Text style={[styles.ndviPillLabel, { color: ndviColor }]}>{ndviHealthLabel}</Text>
                </View>
              </View>
            </View>

            {/* Map */}
            <LeafletMap
              corners={farmCorners}
              ndviValue={NDVI_VALUE}
              interactive={false}
              height={240}
              centerLat={19.9975}
              centerLng={73.7898}
              zoom={farmCorners.length >= 2 ? 14 : 13}
            />

            {/* Stats row */}
            <View style={styles.mapStatsRow}>
              {[
                { icon: 'leaf-outline', label: 'Vegetation', value: ndviHealthLabel, color: ndviColor },
                { icon: 'resize-outline', label: 'Area', value: farmArea > 0 ? `${farmArea.toFixed(1)} ha` : '— ha', color: Colors.primary },
                { icon: 'time-outline', label: 'Updated', value: 'Just now', color: Colors.textMuted },
              ].map(s => (
                <View key={s.label} style={styles.mapStat}>
                  <Ionicons name={s.icon as any} size={15} color={s.color} />
                  <Text style={[styles.mapStatVal, { color: s.color }]}>{s.value}</Text>
                  <Text style={styles.mapStatLabel}>{s.label}</Text>
                </View>
              ))}
            </View>

            {/* Reconfigure button */}
            <TouchableOpacity
              style={styles.reconfigBtn}
              onPress={() => router.push('/onboarding/farm-setup')}
              activeOpacity={0.75}
            >
              <Ionicons name="map-outline" size={15} color={Colors.primary} />
              <Text style={styles.reconfigBtnText}>Reconfigure Farm Corners</Text>
              <Ionicons name="chevron-forward" size={14} color={Colors.primary} style={{ marginLeft: 'auto' }} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flex: 1 },
  headerGrad: {
    paddingTop: Platform.OS === 'android' ? 40 : 16,
    paddingBottom: 28,
    paddingHorizontal: Spacing.lg,
    borderBottomLeftRadius: Radius.xl,
    borderBottomRightRadius: Radius.xl,
  },
  headerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 2,
  },
  headerTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.xxl,
    color: Colors.white,
  },
  notifBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: Spacing.md },
  subTabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.borderLight,
    borderRadius: Radius.sm,
    padding: 3,
    marginBottom: Spacing.md,
  },
  subTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: Radius.xs,
  },
  subTabActive: {
    backgroundColor: Colors.cardBg,
    ...Shadow.sm,
  },
  subTabText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
  },
  subTabTextActive: {
    color: Colors.primary,
    fontFamily: 'Inter_600SemiBold',
  },
  tabContent: {
    backgroundColor: Colors.cardBg,
    borderRadius: Radius.lg,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  ndviRow: { flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.md },
  soilHealthCard: {
    flex: 1,
    backgroundColor: Colors.cardBg,
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  soilHealthTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.md,
    color: Colors.textDark,
    marginBottom: 4,
  },
  soilScore: {
    fontFamily: 'Inter_700Bold',
    fontSize: 32,
    color: Colors.warning,
    lineHeight: 36,
  },
  soilScoreMax: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginBottom: Spacing.sm,
  },
  soilBars: { gap: 6 },
  soilBarRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  soilBarLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    width: 16,
  },
  soilBarTrack: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.borderLight,
    borderRadius: 3,
  },
  soilBarFill: {
    height: 6,
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },

  // ── NDVI Farm Map card styles ─────────────────────────────────────────────
  mapCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  mapCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  mapCardTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.lg,
    color: Colors.textDark,
  },
  mapCardSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    marginTop: 2,
  },
  mapHeaderRight: { justifyContent: 'flex-end' as const },
  ndviPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  ndviDot: { width: 10, height: 10, borderRadius: 5 },
  ndviPillVal: { fontFamily: 'Inter_700Bold', fontSize: FontSize.md },
  ndviPillLabel: { fontFamily: 'Inter_500Medium', fontSize: FontSize.xs },
  mapStatsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  mapStat: { flex: 1, alignItems: 'center', gap: 3 },
  mapStatVal: { fontFamily: 'Inter_600SemiBold', fontSize: FontSize.sm },
  mapStatLabel: { fontFamily: 'Inter_400Regular', fontSize: FontSize.xs, color: Colors.textMuted },
  reconfigBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    backgroundColor: Colors.primaryLight + '40',
  },
  reconfigBtnText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.sm,
    color: Colors.primary,
    flex: 1,
  },

  // ── Crop Selector ─────────────────────────────────────────────────────────
  cropSelectorCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  cropSelectorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: Spacing.sm,
  },
  cropSelectorTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.md,
    color: Colors.textDark,
    flex: 1,
  },
  cropActivePill: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  cropActivePillText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.xs,
    color: Colors.primary,
  },
  cropScroll: { marginHorizontal: -4 },
  cropChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.borderLight,
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cropChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  cropChipText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },
  cropChipTextActive: {
    color: Colors.white,
    fontFamily: 'Inter_600SemiBold',
  },

  // ── Analyse Button ────────────────────────────────────────────────────────
  analyseBtn: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  analyseBtnActive: { opacity: 0.88 },
  analyseBtnGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 18,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.lg,
  },
  analyseBtnText: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.lg,
    color: Colors.white,
  },
  analyseBtnSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
  },
});



const tabStyles = StyleSheet.create({
  container: { padding: Spacing.md },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: Spacing.md, gap: 12 },
  stepCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  stepActive: { backgroundColor: Colors.primary },
  stepDone: { backgroundColor: Colors.success },
  connector: {
    position: 'absolute',
    left: 19,
    top: 40,
    width: 2,
    height: 36,
    backgroundColor: Colors.border,
  },
  connectorDone: { backgroundColor: Colors.success },
  stepInfo: { flex: 1, paddingTop: 8 },
  stepLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.md,
    color: Colors.textDark,
  },
  stepDesc: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginTop: 2,
  },
  scanBtn: { borderRadius: Radius.md, overflow: 'hidden', marginTop: Spacing.sm },
  scanBtnActive: { opacity: 0.9 },
  scanGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: Radius.md,
  },
  scanBtnText: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.lg,
    color: Colors.white,
  },
  progressContainer: { marginTop: Spacing.md },
  progressBar: {
    height: 6,
    backgroundColor: Colors.borderLight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  progressText: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.xs,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: 6,
  },
  dropZone: {
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    borderRadius: Radius.lg,
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    marginBottom: Spacing.md,
    backgroundColor: Colors.primaryLight + '40',
  },
  dropIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  dropTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.lg,
    color: Colors.textDark,
    marginBottom: 4,
  },
  dropSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginBottom: Spacing.md,
  },
  browseBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.sm,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  browseBtnText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.sm,
    color: Colors.white,
  },
  recentLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginBottom: Spacing.sm,
  },
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.borderLight,
    borderRadius: Radius.sm,
    padding: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  fileName: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.sm,
    color: Colors.textDark,
    flex: 1,
  },
  fieldGroup: { marginBottom: Spacing.md },
  fieldLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fieldInput: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.borderLight,
    borderRadius: Radius.sm,
    padding: Spacing.sm + 2,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  fieldValue: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.md,
    color: Colors.textDark,
    flex: 1,
  },
  cropGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cropChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.borderLight,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cropChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  cropChipText: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.sm,
    color: Colors.textMuted,
  },

  // ── Calibration Card styles ────────────────────────────────────────────────
  calibCard: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginTop: Spacing.md,
  },
  calibGrad: {
    padding: Spacing.lg,
    alignItems: 'center',
  },
  calibIconWrap: {
    width: 90,
    height: 90,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  pulseRing: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2.5,
  },
  calibIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calibTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.lg,
    textAlign: 'center',
    marginBottom: 6,
  },
  calibInstr: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.sm,
  },
  waveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 36,
    marginBottom: Spacing.sm,
  },
  waveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  calibReady: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.xs,
    textAlign: 'center',
    marginBottom: Spacing.lg,
    letterSpacing: 0.5,
  },
  acceptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 14,
    borderRadius: Radius.md,
    width: '100%',
    justifyContent: 'center',
  },
  acceptBtnText: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.md,
    color: Colors.white,
  },

  // ── Soil Sensing Card styles ───────────────────────────────────────────────
  sensorBowl: {
    width: 90,
    height: 90,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  spinRing: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: '#22C55E',
    borderTopColor: 'transparent',
  },
  sensorCore: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(34,197,94,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ssSensingTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.lg,
    color: Colors.white,
    textAlign: 'center',
    marginBottom: 6,
  },
  ssSensingDesc: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.65)',
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  ssProgressWrap: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  ssProgressFill: {
    height: 8,
    backgroundColor: '#22C55E',
    borderRadius: 4,
  },
  ssProgressPct: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    marginBottom: Spacing.sm,
    letterSpacing: 1,
  },
  ssResultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  ssCheckCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ssResultTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.xl,
    color: Colors.white,
  },
  ssReadings: {
    width: '100%',
    gap: 12,
    marginBottom: Spacing.lg,
  },
  ssReadingRow: {
    gap: 4,
  },
  ssReadingMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ssReadingLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.8)',
  },
  ssReadingValue: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.sm,
  },
  ssBarTrack: {
    height: 7,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  soilSensingBarFill: {
    height: 7,
    borderRadius: 4,
  },
  ssAnalyzeBtn: {
    width: '100%',
    borderRadius: Radius.md,
    overflow: 'hidden',
    marginTop: 4,
  },
  ssAnalyzeGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 15,
    borderRadius: Radius.md,
  },
  ssAnalyzeText: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.md,
    color: Colors.white,
  },
});

