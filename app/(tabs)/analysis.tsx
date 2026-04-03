import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Platform, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle } from 'react-native-svg';
import DeltaTable from '../../components/DeltaTable';
import FertilizerCard, { FertilizerData } from '../../components/FertilizerCard';
import ConsultantReasoning from '../../components/ConsultantReasoning';
import LeafletMap from '../../components/LeafletMap';
import { getFarmCorners } from '../../utils/storage';
import { Corner } from '../../utils/leafletHtml';
import { Colors, Radius, Shadow, FontSize, Spacing } from '../../constants/theme';

const SCORE = 72;
const SIZE = 160;
const STROKE = 14;
const RADIUS_SVG = (SIZE - STROKE) / 2;
const CIRC = 2 * Math.PI * RADIUS_SVG;

// Top level fertilizers are now grouped by zone

// ── Irrigation zone legend + mock NDVI map HTML ──────────────────────────────
function generateZoneMapHTML(corners: Corner[]): string {
  const cornersJson = JSON.stringify(corners);
  const hasCorners = corners.length >= 3;
  return `<!DOCTYPE html>
<html><head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
*{margin:0;padding:0;box-sizing:border-box;}
html,body{width:100%;height:100%;overflow:hidden;background:#1a2e1a;}
#map{width:100%;height:calc(100% - 48px);}
.leaflet-control-attribution{display:none!important;}
.legend{display:flex;gap:6px;align-items:center;justify-content:center;height:48px;background:rgba(255,255,255,0.96);padding:0 12px;flex-wrap:wrap;}
.leg-item{display:flex;align-items:center;gap:4px;font-size:11px;font-family:-apple-system,sans-serif;font-weight:600;}
.leg-dot{width:12px;height:12px;border-radius:2px;}
</style>
</head>
<body>
<div id="map"></div>
<div class="legend">
  <div class="leg-item"><div class="leg-dot" style="background:#22C55E"></div>Good Health</div>
  <div class="leg-item"><div class="leg-dot" style="background:#FDE047"></div>Moderate</div>
  <div class="leg-item"><div class="leg-dot" style="background:#F97316"></div>Stressed</div>
  <div class="leg-item"><div class="leg-dot" style="background:#EF4444"></div>Severe Risk</div>
</div>
<script>
var corners=${cornersJson};
var map=L.map('map',{center:[19.9975,73.7898],zoom:14,zoomControl:false,scrollWheelZoom:false,dragging:false,doubleClickZoom:false});
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:20}).addTo(map);

${hasCorners ? `
var pts=corners.map(function(c){return[c.lat,c.lng];});
var bounds=L.latLngBounds(pts);
map.fitBounds(bounds,{padding:[20,20]});

// Simulate 4 irrigation sub-zones by dividing bounding box
var sw=bounds.getSouthWest(), ne=bounds.getNorthEast();
var midLat=(sw.lat+ne.lat)/2, midLng=(sw.lng+ne.lng)/2;

var zones=[
  {pts:[[sw.lat,sw.lng],[midLat,sw.lng],[midLat,midLng],[sw.lat,midLng]],color:'#22C55E',opacity:0.45},
  {pts:[[midLat,sw.lng],[ne.lat,sw.lng],[ne.lat,midLng],[midLat,midLng]],color:'#FDE047',opacity:0.5},
  {pts:[[sw.lat,midLng],[midLat,midLng],[midLat,ne.lng],[sw.lat,ne.lng]],color:'#F97316',opacity:0.5},
  {pts:[[midLat,midLng],[ne.lat,midLng],[ne.lat,ne.lng],[midLat,ne.lng]],color:'#EF4444',opacity:0.45},
];

zones.forEach(function(z){
  L.polygon(z.pts,{color:z.color,fillColor:z.color,fillOpacity:z.opacity,weight:1.5,opacity:0.7}).addTo(map);
});
L.polygon(pts,{color:'white',fillOpacity:0,weight:2.5,dashArray:'6,4'}).addTo(map);
` : `
// No corners — show a placeholder label
map.setView([19.9975,73.7898],14);
`}
</script>
</body></html>`;
}

// ── Data grouped by Crop Health Zones ──────────────────────────────────────────
const ZONES_DATA = [
  {
    id: 'zone-a',
    title: 'Zone A (SE · 0.8 ha)',
    status: 'Good Health',
    color: '#22C55E',
    issues: [
      { icon: '💧', label: 'Irrigation', detail: 'Water table at 1.2 m depth. Soil moisture 68%. No intervention needed.' },
      { icon: '🌱', label: 'Soil Fertility', detail: 'Phosphorus and Potassium are adequate. No major deficiencies.' },
      { icon: '🧪', label: 'Soil Acidity', detail: 'pH 6.2 — Slightly acidic. Ideal for sugarcane. No liming required.' },
    ],
    fertilizers: [
      {
        name: 'Single Super Phosphate',
        shortName: 'SSP · 16% P₂O₅',
        amount: '45',
        cost: '₹720/ha',
        color: Colors.warning,
        icon: '🔆',
        reason: 'Maintain healthy phosphorus levels and provide necessary sulphur co-supply in this highly productive zone.',
      }
    ]
  },
  {
    id: 'zone-b',
    title: 'Zone B (NE · 0.9 ha)',
    status: 'Moderate Health',
    color: '#FDE047',
    issues: [
      { icon: '💧', label: 'Irrigation', detail: 'Water table at 1.8 m. Soil moisture 52%. Supplemental drip irrigation recommended weekly.' },
      { icon: '🐛', label: 'Pest Risk', detail: 'Aphid population is moderate. Monitor fortnightly, natural predators adequate currently.' },
      { icon: '🧪', label: 'Soil Acidity', detail: 'pH 5.8 — Marginal. Apply agricultural lime at 1.2 t/ha to raise pH to 6.5.' },
    ],
    fertilizers: [
      {
        name: 'Muriate of Potash',
        shortName: 'KCl · 60% K₂O',
        amount: '33',
        cost: '₹528/ha',
        color: Colors.info,
        icon: '💧',
        reason: 'Maintenance dose to ensure cane turgidity and bolster disease resistance given the moderate water stress.',
      }
    ]
  },
  {
    id: 'zone-c',
    title: 'Zone C (SW · 0.7 ha)',
    status: 'Stressed (Water & Pest)',
    color: '#F97316',
    issues: [
      { icon: '💧', label: 'Irrigation', detail: 'Water table at 2.4 m. Moisture 38%. Increasing irrigation frequency from weekly to bi-daily is critical.' },
      { icon: '🐛', label: 'Pest Risk', detail: 'Early larval signs of Stem Borer detected. Release Trichogramma japonicum @50,000/ha.' },
      { icon: '🌾', label: 'Germination Risk', detail: 'Low moisture reduces germination to ~65%. Pre-soak setts for 12 hrs to improve.' },
    ],
    fertilizers: [
      {
        name: 'Zinc Sulphate',
        shortName: 'ZnSO₄ · 21% Zn',
        amount: '25',
        cost: '₹625/ha',
        color: Colors.danger,
        icon: '⚡',
        reason: 'Severe zinc deficiency (0.3 mg/kg) compounding crop stress. Apply immediately to restore enzyme function.',
      }
    ]
  },
  {
    id: 'zone-d',
    title: 'Zone D (NW · 0.8 ha)',
    status: 'Severe Risk',
    color: '#EF4444',
    issues: [
      { icon: '💧', label: 'Irrigation', detail: 'Water table at 3.1 m. Moisture 22%. Immediate flood/sprinkler irrigation required to prevent crop loss.' },
      { icon: '🐛', label: 'Pest Risk', detail: 'Whitefly (Bemisia tabaci) outbreak risk due to extreme stress. Apply Imidacloprid 200 SL.' },
      { icon: '🧪', label: 'Soil Acidity', detail: 'pH 5.4 — Acidic. Aluminium toxicity risk. Deep placement of dolomite lime recommended.' },
      { icon: '🌱', label: 'Nitrogen Deficient', detail: 'Critically low at 148 kg/ha. Primary limiting nutrient constraining recovery.' },
    ],
    fertilizers: [
      {
        name: 'Urea (Nitrogen)',
        shortName: 'CO(NH₂)₂ · 46% N',
        amount: '109',
        cost: '₹1,965/ha',
        color: Colors.primary,
        icon: '🌿',
        reason: 'Essential to rehabilitate this deficient zone. Split application heavily advised to reduce volatilisation given dry soil conditions.',
      }
    ]
  }
];

function ZoneHealthCard({ zone }: { zone: typeof ZONES_DATA[0] }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={zoneStyles.section}>
      <TouchableOpacity style={zoneStyles.sectionHeader} onPress={() => setOpen(!open)} activeOpacity={0.75}>
        <View style={[zoneStyles.itemDot, { backgroundColor: zone.color, height: 16 }]} />
        <View style={{ flex: 1, paddingLeft: 6 }}>
          <Text style={zoneStyles.sectionTitle}>{zone.title}</Text>
          <Text style={[zoneStyles.itemZone, { color: zone.color, fontSize: FontSize.xs, marginTop: 2 }]}>{zone.status}</Text>
        </View>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={Colors.textMuted} />
      </TouchableOpacity>
      
      {open && (
        <View style={zoneStyles.detailsContainer}>
          <Text style={zoneStyles.sectionSubtitle}>Zone Issues & Diagnosis</Text>
          {zone.issues.map((issue, idx) => (
            <View key={idx} style={zoneStyles.issueRow}>
              <Text style={zoneStyles.issueIcon}>{issue.icon}</Text>
              <View style={zoneStyles.itemText}>
                <Text style={zoneStyles.issueLabel}>{issue.label}</Text>
                <Text style={zoneStyles.itemDetail}>{issue.detail}</Text>
              </View>
            </View>
          ))}
          
          <Text style={[zoneStyles.sectionSubtitle, { marginTop: Spacing.md }]}>Targeted Fertilizer</Text>
          {zone.fertilizers.map((f, i) => (
            <View key={f.name} style={{ marginTop: Spacing.sm }}>
              <FertilizerCard data={f} index={i} />
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

export default function AnalysisDashboard() {
  const [farmCorners, setFarmCorners] = useState<Corner[]>([]);

  useEffect(() => {
    getFarmCorners().then(setFarmCorners);
  }, []);

  const zoneMapHtml = generateZoneMapHTML(farmCorners);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient colors={[Colors.primaryDark, Colors.primary]} style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerLabel}>Scan Results · Mar 25, 2025</Text>
              <Text style={styles.headerTitle}>Analysis Dashboard</Text>
            </View>
            <TouchableOpacity style={styles.shareBtn}>
              <Ionicons name="share-social-outline" size={20} color={Colors.white} />
            </TouchableOpacity>
          </View>

          {/* Hero score */}
          <View style={styles.heroCard}>
            <View style={styles.heroGaugeWrap}>
              <Svg width={SIZE} height={SIZE}>
                <Circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS_SVG} stroke="rgba(255,255,255,0.15)" strokeWidth={STROKE} fill="none" />
                <Circle
                  cx={SIZE / 2} cy={SIZE / 2} r={RADIUS_SVG}
                  stroke={Colors.primaryLight} strokeWidth={STROKE} fill="none"
                  strokeDasharray={`${CIRC} ${CIRC}`}
                  strokeDashoffset={CIRC - (SCORE / 100) * CIRC}
                  strokeLinecap="round" rotation="-90" origin={`${SIZE / 2}, ${SIZE / 2}`}
                />
              </Svg>
              <View style={styles.heroCenter}>
                <Text style={styles.heroScore}>{SCORE}%</Text>
                <Text style={styles.heroScoreLabel}>match</Text>
              </View>
            </View>
            <View style={styles.heroInfo}>
              <View style={styles.cropBadge}><Text style={styles.cropBadgeText}>🌾 Sugarcane</Text></View>
              <Text style={styles.heroTitle}>Compatibility Score</Text>
              <Text style={styles.heroSub}>Good match with 3 deficiencies flagged. See zones below.</Text>
              <View style={styles.metaRow}>
                {[{ v: '7', l: 'Parameters' }, { v: '3', l: 'Deficiencies' }, { v: '4', l: 'Amendments' }].map(m => (
                  <View key={m.l} style={styles.metaItem}>
                    <Text style={styles.metaVal}>{m.v}</Text>
                    <Text style={styles.metaLabel}>{m.l}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.body}>
          <DeltaTable />

          {/* ── NDVI + Irrigation Zone Map Card ──────────────────────── */}
          <View style={[styles.zoneCard, Shadow.md]}>
            <View style={styles.zoneCardHeader}>
              <View style={styles.zoneCardTitleRow}>
                <View style={styles.zoneCardIcon}>
                  <Ionicons name="map" size={18} color={Colors.white} />
                </View>
                <View>
                  <Text style={styles.zoneCardTitle}>Crop Health Zones</Text>
                  <Text style={styles.zoneCardSub}>NDVI subzones · Issue heat map</Text>
                </View>
              </View>

              {/* Quick stats */}
              <View style={styles.zoneQuickStats}>
                {[
                  { icon: 'water', label: 'Rainfall', value: '612 mm', color: Colors.info },
                  { icon: 'arrow-down', label: 'Water Table', value: '1.8 m avg', color: '#8B5CF6' },
                  { icon: 'leaf', label: 'NDVI', value: '72 / 100', color: Colors.success },
                ].map(s => (
                  <View key={s.label} style={styles.quickStat}>
                    <Ionicons name={s.icon as any} size={14} color={s.color} />
                    <Text style={[styles.quickStatVal, { color: s.color }]}>{s.value}</Text>
                    <Text style={styles.quickStatLabel}>{s.label}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Zone map (Leaflet iframe) */}
            <LeafletMap
              corners={farmCorners}
              ndviValue={72}
              interactive={false}
              height={260}
              centerLat={19.9975}
              centerLng={73.7898}
              zoom={14}
              style={{ borderRadius: 0 }}
            />

            {/* Zone legend pills */}
            <View style={styles.zoneLegend}>
              {[
                { label: 'Good Health', color: '#22C55E' },
                { label: 'Moderate', color: '#FDE047' },
                { label: 'Stressed', color: '#F97316' },
                { label: 'Severe Risk', color: '#EF4444' },
              ].map(z => (
                <View key={z.label} style={[styles.legendPill, { borderColor: z.color }]}>
                  <View style={[styles.legendDot, { backgroundColor: z.color }]} />
                  <Text style={[styles.legendText, { color: z.color }]}>{z.label}</Text>
                </View>
              ))}
            </View>

            {/* Detailed zone sections */}
            <View style={styles.zoneSections}>
              {ZONES_DATA.map(zone => <ZoneHealthCard key={zone.id} zone={zone} />)}
            </View>
          </View>

          <ConsultantReasoning />

          <View style={styles.actionRow}>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: Colors.primary }]} activeOpacity={0.85}>
              <Ionicons name="download-outline" size={18} color={Colors.white} />
              <Text style={styles.actionBtnText}>Export PDF</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: Colors.cardBg, borderWidth: 1, borderColor: Colors.primary }]} activeOpacity={0.85}>
              <Ionicons name="share-outline" size={18} color={Colors.primary} />
              <Text style={[styles.actionBtnText, { color: Colors.primary }]}>Share</Text>
            </TouchableOpacity>
          </View>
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
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  headerLabel: { fontFamily: 'Inter_400Regular', fontSize: FontSize.xs, color: 'rgba(255,255,255,0.7)', marginBottom: 2 },
  headerTitle: { fontFamily: 'Inter_700Bold', fontSize: FontSize.xxl, color: Colors.white },
  shareBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  heroCard: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: Radius.lg, padding: Spacing.md, gap: Spacing.md, alignItems: 'center' },
  heroGaugeWrap: { position: 'relative', width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  heroCenter: { position: 'absolute', alignItems: 'center' },
  heroScore: { fontFamily: 'Inter_700Bold', fontSize: 32, color: Colors.white, lineHeight: 36 },
  heroScoreLabel: { fontFamily: 'Inter_400Regular', fontSize: FontSize.xs, color: 'rgba(255,255,255,0.7)' },
  heroInfo: { flex: 1 },
  cropBadge: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start', marginBottom: 6 },
  cropBadgeText: { fontFamily: 'Inter_600SemiBold', fontSize: FontSize.xs, color: Colors.white },
  heroTitle: { fontFamily: 'Inter_700Bold', fontSize: FontSize.lg, color: Colors.white, marginBottom: 4 },
  heroSub: { fontFamily: 'Inter_400Regular', fontSize: FontSize.xs, color: 'rgba(255,255,255,0.8)', lineHeight: 18, marginBottom: Spacing.sm },
  metaRow: { flexDirection: 'row', gap: 12 },
  metaItem: { alignItems: 'center' },
  metaVal: { fontFamily: 'Inter_700Bold', fontSize: FontSize.xl, color: Colors.white },
  metaLabel: { fontFamily: 'Inter_400Regular', fontSize: 10, color: 'rgba(255,255,255,0.7)', marginTop: -2 },

  body: { padding: Spacing.md },
  sectionTitle: { fontFamily: 'Inter_700Bold', fontSize: FontSize.lg, color: Colors.textDark, marginBottom: 2 },
  sectionSub: { fontFamily: 'Inter_400Regular', fontSize: FontSize.xs, color: Colors.textMuted, marginBottom: Spacing.md },

  // ── NDVI Zone Card ────────────────────────────────────────────────────────
  zoneCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  zoneCardHeader: {
    padding: Spacing.md,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.primaryDark,
  },
  zoneCardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: Spacing.sm },
  zoneCardIcon: {
    width: 36, height: 36, borderRadius: Radius.sm,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  zoneCardTitle: { fontFamily: 'Inter_700Bold', fontSize: FontSize.md, color: Colors.white },
  zoneCardSub: { fontFamily: 'Inter_400Regular', fontSize: FontSize.xs, color: 'rgba(255,255,255,0.7)', marginTop: 1 },
  zoneQuickStats: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: Radius.sm,
    padding: Spacing.sm,
  },
  quickStat: { flex: 1, alignItems: 'center', gap: 3 },
  quickStatVal: { fontFamily: 'Inter_700Bold', fontSize: FontSize.sm },
  quickStatLabel: { fontFamily: 'Inter_400Regular', fontSize: 10, color: 'rgba(255,255,255,0.65)' },

  zoneLegend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    padding: Spacing.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.borderLight,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  legendPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1.5,
    backgroundColor: Colors.white,
  },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontFamily: 'Inter_600SemiBold', fontSize: 11 },

  zoneSections: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.md },

  actionRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.xl },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: Radius.md, paddingVertical: 14 },
  actionBtnText: { fontFamily: 'Inter_600SemiBold', fontSize: FontSize.md, color: Colors.white },
});

const zoneStyles = StyleSheet.create({
  section: {
    marginTop: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: Colors.borderLight,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: Spacing.sm,
    backgroundColor: Colors.cardBg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sectionEmoji: { fontSize: 18 },
  sectionTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: FontSize.md,
    color: Colors.textDark,
    flex: 1,
  },
  detailsContainer: {
    padding: Spacing.md,
    backgroundColor: Colors.cardBg,
    borderBottomLeftRadius: Radius.md,
    borderBottomRightRadius: Radius.md,
  },
  sectionSubtitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.sm,
    color: Colors.textDark,
    marginBottom: Spacing.sm,
  },
  issueRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: Spacing.sm,
    alignItems: 'flex-start',
  },
  issueIcon: {
    fontSize: 16,
    marginTop: 2,
  },
  issueLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.sm,
    color: Colors.textDark,
    marginBottom: 2,
  },
  itemRow: {
    flexDirection: 'row',
    gap: 10,
    padding: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.cardBg,
  },
  itemDot: {
    width: 4,
    borderRadius: 2,
    marginTop: 4,
    alignSelf: 'stretch',
  },
  itemText: { flex: 1 },
  itemTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, flexWrap: 'wrap', gap: 4 },
  itemZone: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: FontSize.sm,
    color: Colors.textDark,
    flex: 1,
  },
  statusPill: {
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusPillText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
  },
  itemDetail: {
    fontFamily: 'Inter_400Regular',
    fontSize: FontSize.sm,
    color: Colors.textMuted,
    lineHeight: 19,
  },
});
