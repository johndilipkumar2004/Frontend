import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Dimensions, Modal, TextInput, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, GRADIENTS, RADIUS } from '../utils/theme';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { MOCK_USERS, MOCK_CLASSES, MOCK_ACTIVITY, MOCK_WEEKLY_TREND, MOCK_DEPT_ATTENDANCE } from '../data/mockData';
import { GlassCard, GradientCard, AnimatedCounter, StatusBadge, SectionHeader, FadeInView, PrimaryButton } from '../components/UI';

const { width } = Dimensions.get('window');

const STATS = [
  { label: 'Total Students', value: 1247, icon: 'people-outline', gradient: [COLORS.purple, '#6D28D9'], suffix: '' },
  { label: 'Total Faculty', value: 86, icon: 'school-outline', gradient: [COLORS.gold, '#D97706'], suffix: '' },
  { label: 'Total Classes', value: 234, icon: 'book-outline', gradient: [COLORS.blue, '#1D4ED8'], suffix: '' },
  { label: 'Attendance Rate', value: 84, icon: 'trending-up-outline', gradient: [COLORS.green, '#16A34A'], suffix: '%' },
];

const QUICK_ACTIONS = [
  { label: 'Add Faculty', icon: 'person-add-outline', color: COLORS.purple },
  { label: 'Remove Faculty', icon: 'person-remove-outline', color: COLORS.blue },
  { label: 'Create Class', icon: 'add-circle-outline', color: COLORS.green },
  { label: 'Assign Faculty', icon: 'git-branch-outline', color: COLORS.gold },
  { label: 'Announcement', icon: 'megaphone-outline', color: COLORS.purple },
];

export default function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const { user } = useAuth();
  const { isDark, colors } = useTheme();
  const [notifCount] = useState(3);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      {/* Header */}
      <LinearGradient colors={['#1a0b2e', '#111111']} style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerBrand}>
            <Text style={styles.brandEmoji}>🎓</Text>
            <View>
              <Text style={styles.brandTitle}>Smart Attendance AI</Text>
              <Text style={styles.brandSub}>Admin Dashboard</Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="notifications-outline" size={20} color={colors.primaryText} />
              {notifCount > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{notifCount}</Text></View>}
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconBtn} onPress={onLogout}>
              <Ionicons name="log-out-outline" size={20} color={COLORS.red} />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.adminInfo}>
          <View style={styles.avatarCircle}>
            <Text style={{ fontSize: 22 }}>👨‍💼</Text>
          </View>
          <View>
            <Text style={styles.adminName}>{user?.name}</Text>
            <Text style={styles.adminRole}>University Administrator</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.content}>
        {/* Stats */}
        <FadeInView delay={50}>
          <SectionHeader title="Overview" />
          <View style={styles.statsGrid}>
            {STATS.map((s, i) => (
              <FadeInView key={s.label} delay={i * 80}>
                <GradientCard colors={s.gradient} style={styles.statCard}>
                  <Ionicons name={s.icon as any} size={22} color="rgba(255,255,255,0.8)" />
                  <AnimatedCounter
                    value={s.value}
                    suffix={s.suffix}
                    style={styles.statValue}
                  />
                  <Text style={styles.statLabel}>{s.label}</Text>
                </GradientCard>
              </FadeInView>
            ))}
          </View>
        </FadeInView>

        {/* Quick Actions */}
        <FadeInView delay={200}>
          <SectionHeader title="Quick Actions" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}>
            {QUICK_ACTIONS.map((a, i) => (
              <TouchableOpacity key={a.label} style={[styles.actionChip, { borderColor: a.color + '44' }]} activeOpacity={0.8}>
                <View style={[styles.actionIconWrap, { backgroundColor: a.color + '22' }]}>
                  <Ionicons name={a.icon as any} size={18} color={a.color} />
                </View>
                <Text style={[styles.actionLabel, { color: a.color }]}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </FadeInView>

        {/* Faculty List */}
        <FadeInView delay={280}>
          <SectionHeader title="Faculty" action="View All" />
          <GlassCard style={{ padding: 0, overflow: 'hidden' }}>
            {/* Table Header */}
            <View style={[styles.tableHeader, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }]}>
              <Text style={[styles.tableHeadText, { flex: 2 }]}>Name</Text>
              <Text style={[styles.tableHeadText, { flex: 1.5 }]}>Department</Text>
              <Text style={[styles.tableHeadText, { flex: 0.8, textAlign: 'right' }]}>Action</Text>
            </View>
            {MOCK_USERS.faculty.map((f, i) => (
              <View key={f.id} style={[styles.tableRow, { borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.borderColor }]}>
                <View style={{ flex: 2, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={[styles.miniAvatar, { backgroundColor: COLORS.purple + '33' }]}>
                    <Text style={{ fontSize: 12 }}>👨‍🏫</Text>
                  </View>
                  <View>
                    <Text style={[styles.tableCell, { color: colors.primaryText }]}>{f.name}</Text>
                    <Text style={[styles.tableSub, { color: colors.secondaryText }]}>{f.email}</Text>
                  </View>
                </View>
                <Text style={[styles.tableCell, { flex: 1.5, color: colors.secondaryText, fontSize: 12 }]}>{f.department}</Text>
                <TouchableOpacity style={[styles.editBtn, { flex: 0.8, alignSelf: 'center' }]}>
                  <Text style={styles.editBtnText}>Edit</Text>
                </TouchableOpacity>
              </View>
            ))}
          </GlassCard>
        </FadeInView>

        {/* Student List */}
        <FadeInView delay={360}>
          <SectionHeader title="Students" action="View All" style={{ marginTop: 20 }} />
          <GlassCard style={{ padding: 0, overflow: 'hidden' }}>
            <View style={[styles.tableHeader, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }]}>
              <Text style={[styles.tableHeadText, { flex: 2 }]}>Student</Text>
              <Text style={[styles.tableHeadText, { flex: 1 }]}>Roll No.</Text>
              <Text style={[styles.tableHeadText, { flex: 1, textAlign: 'right' }]}>Att. %</Text>
            </View>
            {MOCK_USERS.students.map((s, i) => {
              const attColor = s.attendance >= 90 ? COLORS.green : s.attendance >= 75 ? COLORS.blueLight : COLORS.orange;
              return (
                <View key={s.id} style={[styles.tableRow, { borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.borderColor }]}>
                  <View style={{ flex: 2, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View style={[styles.miniAvatar, { backgroundColor: COLORS.blue + '33' }]}>
                      <Text style={{ fontSize: 12 }}>🧑‍🎓</Text>
                    </View>
                    <View>
                      <Text style={[styles.tableCell, { color: colors.primaryText }]}>{s.name}</Text>
                      <Text style={[styles.tableSub, { color: colors.secondaryText }]}>{s.department}</Text>
                    </View>
                  </View>
                  <Text style={[styles.tableCell, { flex: 1, color: colors.secondaryText }]}>{s.rollNumber}</Text>
                  <Text style={[styles.tableCell, { flex: 1, textAlign: 'right', color: attColor, fontWeight: '700' }]}>{s.attendance}%</Text>
                </View>
              );
            })}
          </GlassCard>
        </FadeInView>

        {/* Recent Activity */}
        <FadeInView delay={440}>
          <SectionHeader title="Recent Activity" action="See All" style={{ marginTop: 20 }} />
          <GlassCard style={{ padding: 0, overflow: 'hidden' }}>
            <View style={[styles.tableHeader, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }]}>
              <Text style={[styles.tableHeadText, { flex: 2 }]}>Student</Text>
              <Text style={[styles.tableHeadText, { flex: 1 }]}>Class</Text>
              <Text style={[styles.tableHeadText, { flex: 1 }]}>Status</Text>
              <Text style={[styles.tableHeadText, { flex: 1 }]}>Time</Text>
            </View>
            {MOCK_ACTIVITY.map((a, i) => (
              <View key={i} style={[styles.tableRow, { borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.borderColor }]}>
                <Text style={[styles.tableCell, { flex: 2, color: colors.primaryText }]}>{a.student}</Text>
                <Text style={[styles.tableCell, { flex: 1, color: colors.secondaryText }]}>{a.class}</Text>
                <View style={{ flex: 1 }}>
                  <StatusBadge status={a.status as any} />
                </View>
                <Text style={[styles.tableCell, { flex: 1, color: colors.secondaryText, fontSize: 11 }]}>{a.time}</Text>
              </View>
            ))}
          </GlassCard>
        </FadeInView>

        {/* Dept Chart */}
        <FadeInView delay={520}>
          <SectionHeader title="Dept. Attendance" style={{ marginTop: 20 }} />
          <GlassCard>
            {MOCK_DEPT_ATTENDANCE.map((d, i) => (
              <View key={d.dept} style={{ marginBottom: i === MOCK_DEPT_ATTENDANCE.length - 1 ? 0 : 14 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                  <Text style={{ color: colors.primaryText, fontSize: 13, fontWeight: '600' }}>{d.dept}</Text>
                  <Text style={{ color: d.percentage >= 85 ? COLORS.green : d.percentage >= 75 ? COLORS.blueLight : COLORS.orange, fontWeight: '700', fontSize: 13 }}>{d.percentage}%</Text>
                </View>
                <View style={{ height: 6, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 3, overflow: 'hidden' }}>
                  <LinearGradient
                    colors={[COLORS.purple, COLORS.blue]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={{ width: `${d.percentage}%`, height: '100%' }}
                  />
                </View>
              </View>
            ))}
          </GlassCard>
        </FadeInView>

        {/* Developer Credit */}
        <FadeInView delay={600}>
          <View style={styles.devCredit}>
            <Text style={styles.devLabel}>Developed by</Text>
            <Text style={styles.devName}>John Dilip Kumar Vallamreddi</Text>
            <Text style={styles.devRole}>Web Developer</Text>
          </View>
        </FadeInView>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 20, paddingTop: 56, paddingBottom: 24 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  headerBrand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandEmoji: { fontSize: 24 },
  brandTitle: { fontSize: 16, fontWeight: '800', color: '#fff', letterSpacing: -0.3 },
  brandSub: { fontSize: 11, color: COLORS.text2 },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
  },
  badge: {
    position: 'absolute', top: -2, right: -2,
    width: 16, height: 16, borderRadius: 8,
    backgroundColor: COLORS.red, alignItems: 'center', justifyContent: 'center',
  },
  badgeText: { color: '#fff', fontSize: 9, fontWeight: '700' },
  adminInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarCircle: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: 'rgba(139,92,246,0.25)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: COLORS.purple + '66',
  },
  adminName: { fontSize: 18, fontWeight: '800', color: '#fff' },
  adminRole: { fontSize: 12, color: COLORS.gold, marginTop: 2 },
  content: { padding: 20 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  statCard: { width: (width - 50) / 2, minHeight: 110, gap: 6 },
  statValue: { fontSize: 28, fontWeight: '800', color: '#fff', marginTop: 4 },
  statLabel: { fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
  actionChip: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 14, paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: RADIUS.full, borderWidth: 1,
    marginBottom: 16,
  },
  actionIconWrap: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: 13, fontWeight: '600' },
  tableHeader: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10 },
  tableHeadText: { fontSize: 11, fontWeight: '700', color: COLORS.text2, textTransform: 'uppercase', letterSpacing: 0.5 },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  tableCell: { fontSize: 13, fontWeight: '500' },
  tableSub: { fontSize: 11, marginTop: 1 },
  miniAvatar: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  editBtn: {
    paddingHorizontal: 10, paddingVertical: 4,
    backgroundColor: 'rgba(139,92,246,0.15)',
    borderRadius: RADIUS.full, borderWidth: 1,
    borderColor: COLORS.purple + '44',
    alignItems: 'center',
  },
  editBtnText: { color: COLORS.purple, fontSize: 11, fontWeight: '600' },
  devCredit: { alignItems: 'center', marginTop: 32, paddingTop: 20, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' },
  devLabel: { fontSize: 10, color: COLORS.text3, textTransform: 'uppercase', letterSpacing: 1 },
  devName: { fontSize: 13, color: COLORS.gold, fontWeight: '600', marginTop: 4 },
  devRole: { fontSize: 11, color: COLORS.text2, marginTop: 2 },
});
