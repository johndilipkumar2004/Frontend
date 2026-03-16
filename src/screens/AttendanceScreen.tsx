import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { MOCK_ATTENDANCE, MOCK_CLASSES, MOCK_USERS } from '../data/mockData';
import { GlassCard, SectionHeader, StatusBadge, FadeInView } from '../components/UI';

export default function AttendanceScreen() {
  const { user } = useTheme();
  const { colors, isDark } = useTheme();
  const { user: authUser } = useAuth();
  const [filter, setFilter] = useState<'all' | 'present' | 'absent'>('all');

  const filtered = filter === 'all' ? MOCK_ATTENDANCE : MOCK_ATTENDANCE.filter(a => a.status === filter);

  const presentCount = MOCK_ATTENDANCE.filter(a => a.status === 'present').length;
  const absentCount = MOCK_ATTENDANCE.filter(a => a.status === 'absent').length;
  const pct = Math.round((presentCount / MOCK_ATTENDANCE.length) * 100);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
    >
      <FadeInView>
        <Text style={[styles.pageTitle, { color: colors.primaryText }]}>Attendance</Text>
      </FadeInView>

      {/* Summary Card */}
      <FadeInView delay={80}>
        <GlassCard style={styles.summaryCard}>
          <LinearGradient colors={['rgba(139,92,246,0.15)', 'rgba(37,99,235,0.1)']} style={StyleSheet.absoluteFill} />
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: COLORS.green }]}>{presentCount}</Text>
              <Text style={[styles.summaryLabel, { color: colors.secondaryText }]}>Present</Text>
            </View>
            <View style={styles.pctCircle}>
              <Text style={styles.pctValue}>{pct}%</Text>
              <Text style={styles.pctLabel}>Attendance</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={[styles.summaryValue, { color: COLORS.red }]}>{absentCount}</Text>
              <Text style={[styles.summaryLabel, { color: colors.secondaryText }]}>Absent</Text>
            </View>
          </View>
          <View style={styles.progressTrack}>
            <LinearGradient
              colors={[COLORS.purple, COLORS.blue]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={[styles.progressFill, { width: `${pct}%` }]}
            />
          </View>
        </GlassCard>
      </FadeInView>

      {/* Filter Pills */}
      <FadeInView delay={140}>
        <View style={styles.filterRow}>
          {(['all', 'present', 'absent'] as const).map(f => (
            <TouchableOpacity
              key={f}
              onPress={() => setFilter(f)}
              style={[
                styles.filterPill,
                { borderColor: filter === f ? COLORS.purple : colors.borderColor },
                filter === f && { backgroundColor: COLORS.purple + '22' },
              ]}
            >
              <Text style={[styles.filterText, { color: filter === f ? COLORS.purple : colors.secondaryText }]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </FadeInView>

      {/* Attendance Records */}
      <FadeInView delay={200}>
        <SectionHeader title={`Records (${filtered.length})`} />
        <GlassCard style={{ padding: 0, overflow: 'hidden' }}>
          <View style={[styles.tableHeader, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }]}>
            <Text style={[styles.thText, { flex: 1.2 }]}>Date</Text>
            <Text style={[styles.thText, { flex: 2 }]}>Subject</Text>
            <Text style={[styles.thText, { flex: 1.5 }]}>Faculty</Text>
            <Text style={[styles.thText, { flex: 1, textAlign: 'right' }]}>Status</Text>
          </View>
          {filtered.map((a, i) => (
            <FadeInView key={i} delay={i * 40}>
              <View style={[styles.row, { borderTopWidth: i > 0 ? 1 : 0, borderTopColor: colors.borderColor }]}>
                <View style={{ flex: 1.2 }}>
                  <Text style={[styles.cellMain, { color: colors.primaryText }]}>{a.date.slice(5)}</Text>
                </View>
                <Text style={[styles.cellMain, { flex: 2, color: colors.primaryText }]} numberOfLines={1}>{a.subject}</Text>
                <Text style={[styles.cellSub, { flex: 1.5, color: colors.secondaryText }]} numberOfLines={1}>{a.faculty}</Text>
                <View style={{ flex: 1, alignItems: 'flex-end' }}>
                  <StatusBadge status={a.status as any} />
                </View>
              </View>
            </FadeInView>
          ))}
        </GlassCard>
      </FadeInView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  pageTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5, marginBottom: 20 },
  summaryCard: { marginBottom: 16, overflow: 'hidden' },
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  summaryItem: { alignItems: 'center' },
  summaryValue: { fontSize: 32, fontWeight: '800' },
  summaryLabel: { fontSize: 12, marginTop: 2 },
  pctCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(139,92,246,0.2)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: COLORS.purple + '44',
  },
  pctValue: { fontSize: 20, fontWeight: '800', color: COLORS.purple },
  pctLabel: { fontSize: 9, color: COLORS.text2, marginTop: 2 },
  progressTrack: { height: 6, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  filterPill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: RADIUS.full, borderWidth: 1 },
  filterText: { fontSize: 13, fontWeight: '600' },
  tableHeader: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10 },
  thText: { fontSize: 10, fontWeight: '700', color: COLORS.text2, textTransform: 'uppercase', letterSpacing: 0.4 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  cellMain: { fontSize: 13, fontWeight: '500' },
  cellSub: { fontSize: 11 },
});
