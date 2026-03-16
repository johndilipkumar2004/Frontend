import React from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, RADIUS } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';
import { MOCK_WEEKLY_TREND, MOCK_MONTHLY_TREND, MOCK_DEPT_ATTENDANCE, MOCK_SUBJECT_ATTENDANCE } from '../data/mockData';
import { GlassCard, SectionHeader, FadeInView } from '../components/UI';

const { width } = Dimensions.get('window');

export default function AnalyticsScreen({ role }: { role: string }) {
  const { colors, isDark } = useTheme();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
    >
      <FadeInView style={{ marginBottom: 24 }}>
        <Text style={[styles.pageTitle, { color: colors.primaryText }]}>Analytics</Text>
        <Text style={[styles.pageSub, { color: colors.secondaryText }]}>
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </Text>
      </FadeInView>

      {/* Weekly Attendance */}
      <FadeInView delay={80}>
        <SectionHeader title="Weekly Attendance Trend" />
        <GlassCard>
          <View style={styles.chartRow}>
            {MOCK_WEEKLY_TREND.map((d, i) => (
              <View key={d.day} style={styles.barGroup}>
                <Text style={{ color: colors.secondaryText, fontSize: 10, marginBottom: 4 }}>{d.percentage}</Text>
                <View style={styles.barTrack}>
                  <LinearGradient
                    colors={d.percentage >= 85 ? [COLORS.green, COLORS.cyan] : d.percentage >= 75 ? [COLORS.purple, COLORS.blue] : [COLORS.orange, '#EA580C']}
                    style={[styles.barFill, { height: `${d.percentage}%` }]}
                  />
                </View>
                <Text style={{ color: colors.secondaryText, fontSize: 11, marginTop: 6 }}>{d.day}</Text>
              </View>
            ))}
          </View>
        </GlassCard>
      </FadeInView>

      {/* Monthly Trend */}
      <FadeInView delay={160}>
        <SectionHeader title="Monthly Trend" style={{ marginTop: 20 }} />
        <GlassCard>
          <View style={styles.lineChart}>
            {MOCK_MONTHLY_TREND.map((d, i) => (
              <View key={d.month} style={{ alignItems: 'center', flex: 1 }}>
                <View style={[styles.lineNode, {
                  backgroundColor: COLORS.purple,
                  bottom: `${d.percentage - 60}%`,
                }]} />
                <Text style={{ color: colors.secondaryText, fontSize: 10, marginTop: 'auto' }}>{d.month}</Text>
              </View>
            ))}
          </View>

          {/* Simple area visualization */}
          <View style={{ marginTop: 8 }}>
            {MOCK_MONTHLY_TREND.map(d => (
              <View key={d.month} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <Text style={{ color: colors.secondaryText, fontSize: 12, width: 28 }}>{d.month}</Text>
                <View style={{ flex: 1, height: 6, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 3, overflow: 'hidden' }}>
                  <LinearGradient
                    colors={[COLORS.purple, COLORS.blue]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={{ width: `${d.percentage}%`, height: '100%' }}
                  />
                </View>
                <Text style={{ color: d.percentage >= 85 ? COLORS.green : d.percentage >= 75 ? COLORS.blueLight : COLORS.orange, fontWeight: '700', fontSize: 12, width: 34 }}>{d.percentage}%</Text>
              </View>
            ))}
          </View>
        </GlassCard>
      </FadeInView>

      {/* Dept Comparison (admin/faculty) */}
      {(role === 'admin' || role === 'faculty') && (
        <FadeInView delay={240}>
          <SectionHeader title="Department Comparison" style={{ marginTop: 20 }} />
          <View style={styles.deptGrid}>
            {MOCK_DEPT_ATTENDANCE.map(d => (
              <GlassCard key={d.dept} style={styles.deptCard}>
                <LinearGradient
                  colors={d.percentage >= 85 ? ['rgba(34,197,94,0.15)', 'rgba(34,197,94,0.05)'] : ['rgba(139,92,246,0.15)', 'rgba(37,99,235,0.05)']}
                  style={StyleSheet.absoluteFill}
                />
                <Text style={[styles.deptName, { color: colors.primaryText }]}>{d.dept}</Text>
                <Text style={[styles.deptPct, { color: d.percentage >= 85 ? COLORS.green : d.percentage >= 75 ? COLORS.blueLight : COLORS.orange }]}>
                  {d.percentage}%
                </Text>
                <View style={{ height: 4, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 2, overflow: 'hidden', marginTop: 8 }}>
                  <LinearGradient
                    colors={d.percentage >= 85 ? [COLORS.green, COLORS.cyan] : [COLORS.purple, COLORS.blue]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={{ width: `${d.percentage}%`, height: '100%' }}
                  />
                </View>
              </GlassCard>
            ))}
          </View>
        </FadeInView>
      )}

      {/* Subject Breakdown (student) */}
      {role === 'student' && (
        <FadeInView delay={240}>
          <SectionHeader title="Subject-wise Breakdown" style={{ marginTop: 20 }} />
          <GlassCard style={{ gap: 16 }}>
            {MOCK_SUBJECT_ATTENDANCE.map(s => (
              <View key={s.subject}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                  <Text style={{ color: colors.primaryText, fontSize: 13, fontWeight: '600', flex: 1 }} numberOfLines={1}>{s.subject}</Text>
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <Text style={{ color: colors.secondaryText, fontSize: 12 }}>{s.present}/{s.total}</Text>
                    <Text style={{ color: s.percentage >= 75 ? COLORS.green : COLORS.orange, fontWeight: '800', fontSize: 13 }}>{s.percentage}%</Text>
                  </View>
                </View>
                <View style={{ height: 8, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 4, overflow: 'hidden' }}>
                  <LinearGradient
                    colors={s.percentage >= 75 ? [COLORS.purple, COLORS.blue] : [COLORS.orange, '#EA580C']}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={{ width: `${s.percentage}%`, height: '100%' }}
                  />
                </View>
              </View>
            ))}
          </GlassCard>
        </FadeInView>
      )}

      {/* Performance Summary */}
      <FadeInView delay={320}>
        <SectionHeader title="Performance Summary" style={{ marginTop: 20 }} />
        <View style={styles.summaryGrid}>
          {[
            { label: 'Excellent (90%+)', count: role === 'admin' ? 412 : 1, color: COLORS.green, icon: '🏆' },
            { label: 'Good (75-90%)', count: role === 'admin' ? 635 : 2, color: COLORS.blueLight, icon: '👍' },
            { label: 'Needs Attention', count: role === 'admin' ? 200 : 1, color: COLORS.orange, icon: '⚠️' },
          ].map(s => (
            <GlassCard key={s.label} style={styles.summaryCard}>
              <Text style={styles.summaryEmoji}>{s.icon}</Text>
              <Text style={[styles.summaryCount, { color: s.color }]}>{s.count}</Text>
              <Text style={[styles.summaryLabel, { color: colors.secondaryText }]}>{s.label}</Text>
            </GlassCard>
          ))}
        </View>
      </FadeInView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  pageTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  pageSub: { fontSize: 13, marginTop: 4 },
  chartRow: { flexDirection: 'row', alignItems: 'flex-end', height: 100, gap: 6 },
  barGroup: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  barTrack: { flex: 1, width: '80%', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 4, overflow: 'hidden', justifyContent: 'flex-end' },
  barFill: { width: '100%', borderRadius: 4 },
  lineChart: { flexDirection: 'row', height: 80, alignItems: 'flex-end', position: 'relative' },
  lineNode: { width: 10, height: 10, borderRadius: 5, position: 'absolute' },
  deptGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  deptCard: { width: (width - 50) / 2, overflow: 'hidden' },
  deptName: { fontSize: 13, fontWeight: '700' },
  deptPct: { fontSize: 24, fontWeight: '800', marginTop: 4 },
  summaryGrid: { flexDirection: 'row', gap: 10 },
  summaryCard: { flex: 1, alignItems: 'center', gap: 4 },
  summaryEmoji: { fontSize: 24, marginBottom: 4 },
  summaryCount: { fontSize: 22, fontWeight: '800' },
  summaryLabel: { fontSize: 10, textAlign: 'center', lineHeight: 14 },
});
