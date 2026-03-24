import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Dimensions, Modal, TextInput, Alert, ActivityIndicator,
  AppState,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../utils/theme';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  apiGetStudentAttendance,
  apiGetStudentSubjectAttendance,
  apiChangePassword,
} from '../utils/api';
import {
  GlassCard, GradientCard, AnimatedCounter, StatusBadge,
  SectionHeader, FadeInView, PrimaryButton, ProgressBar,
} from '../components/UI';

const { width } = Dimensions.get('window');

interface AttendanceRecord {
  date: string;
  status: string;
  subjects?: { subject_name: string };
  faculty?: { faculty_name: string };
}

interface SubjectAttendance {
  subject: string;
  total: number;
  present: number;
  absent: number;
  percentage: number;
}

interface AttendanceData {
  total: number;
  present: number;
  absent: number;
  percentage: number;
  records: AttendanceRecord[];
}

export default function StudentDashboard({ onLogout }: { onLogout: () => void }) {
  const { user } = useAuth();
  const { isDark, colors } = useTheme();

  const [loading, setLoading] = useState(true);
  const [attendanceData, setAttendanceData] = useState<AttendanceData>({
    total: 0, present: 0, absent: 0, percentage: 0, records: [],
  });
  const [subjectData, setSubjectData] = useState<SubjectAttendance[]>([]);
  const [pwModal, setPwModal] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [saving, setSaving] = useState(false);

  // Check all possible field names the backend may use
  const studentId =
    (user as any)?.student_id ||
    (user as any)?.roll_number ||
    (user as any)?.rollNumber ||
    (user as any)?.id ||
    '';

  useEffect(() => {
    fetchRealData();
  }, []);

  // Re-fetch whenever the app comes back to the foreground (e.g. after face scan)
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') fetchRealData();
    });
    return () => sub.remove();
  }, []);

  const fetchRealData = async () => {
    if (!studentId) {
      console.warn('StudentDashboard: studentId is empty — check AuthContext user fields');
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      // Small delay ensures backend has finished writing before we read
      await new Promise(r => setTimeout(r, 300));
      const [attResult, subjectResult] = await Promise.all([
        apiGetStudentAttendance(studentId),
        apiGetStudentSubjectAttendance(studentId),
      ]);

      if (attResult.data && !attResult.error) {
        setAttendanceData(attResult.data);
      }

      if (subjectResult.data && !subjectResult.error) {
        setSubjectData(subjectResult.data);
      }
    } catch (error) {
      console.log('Error fetching data:', error);
    }
    setLoading(false);
  };

  const handleSavePw = async () => {
    if (!currentPw || !newPw || !confirmPw) { Alert.alert('Fill all fields'); return; }
    if (newPw !== confirmPw) { Alert.alert('Passwords do not match'); return; }
    setSaving(true);
    const result = await apiChangePassword(currentPw, newPw);
    setSaving(false);
    if (result.error) {
      Alert.alert('❌ Error', result.error);
    } else {
      Alert.alert('✅ Password updated successfully!');
      setPwModal(false);
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
    }
  };

  const { total, present, absent, percentage, records } = attendanceData;

  return (
    <>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Hero Profile Card */}
        <LinearGradient colors={['#1a0b2e', '#0d1b3e', '#111111']} style={styles.heroSection}>
          <View style={styles.heroTop}>
            <Text style={styles.heroAppName}>Smart Attendance AI</Text>
            <View style={styles.heroActions}>
              <TouchableOpacity style={styles.iconBtn} onPress={fetchRealData}>
                <Ionicons name="refresh-outline" size={18} color={COLORS.text2} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={() => setPwModal(true)}>
                <Ionicons name="settings-outline" size={18} color={COLORS.text2} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={onLogout}>
                <Ionicons name="log-out-outline" size={18} color={COLORS.red} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Profile */}
          <View style={styles.profileCard}>
            <LinearGradient
              colors={['rgba(139,92,246,0.2)', 'rgba(37,99,235,0.15)']}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.profileAvatar}>
              <LinearGradient colors={[COLORS.purple, COLORS.blue]} style={StyleSheet.absoluteFill} />
              <Text style={styles.profileAvatarText}>
                {(user?.name ?? 'ST').split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
              </Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.name ?? 'Student'}</Text>
              <Text style={styles.profileDept}>{(user as any)?.department ?? 'CSE'}</Text>
              <View style={styles.profileMeta}>
                <View style={styles.profileTag}>
                  <Ionicons name="id-card-outline" size={11} color={COLORS.text2} />
                  <Text style={styles.profileTagText}>{studentId}</Text>
                </View>
                <View style={styles.profileTag}>
                  <Ionicons name="school-outline" size={11} color={COLORS.text2} />
                  <Text style={styles.profileTagText}>Year {(user as any)?.year ?? '4'}</Text>
                </View>
              </View>
            </View>
            <View style={styles.overallAtt}>
              {loading ? (
                <ActivityIndicator color={COLORS.green} size="small" />
              ) : (
                <>
                  <Text style={[
                    styles.overallAttValue,
                    { color: percentage >= 75 ? COLORS.green : COLORS.orange }
                  ]}>
                    {percentage}%
                  </Text>
                  <Text style={styles.overallAttLabel}>Overall</Text>
                </>
              )}
            </View>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* Loading indicator */}
          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color={COLORS.purple} size="large" />
              <Text style={{ color: colors.secondaryText, marginTop: 10 }}>
                Loading real attendance data...
              </Text>
            </View>
          )}

          {!loading && (
            <>
              {/* Stats Row */}
              <FadeInView delay={50}>
                <View style={styles.statsRow}>
                  {[
                    { label: 'Total Classes', value: total, icon: 'calendar-outline', gradient: [COLORS.blue, '#1D4ED8'] },
                    { label: 'Present', value: present, icon: 'checkmark-circle-outline', gradient: [COLORS.green, '#16A34A'] },
                    { label: 'Absent', value: absent, icon: 'close-circle-outline', gradient: [COLORS.orange, '#EA580C'] },
                  ].map(s => (
                    <GradientCard key={s.label} colors={s.gradient} style={styles.statCard}>
                      <Ionicons name={s.icon as any} size={16} color="rgba(255,255,255,0.7)" />
                      <AnimatedCounter value={s.value} style={styles.statValue} />
                      <Text style={styles.statLabel}>{s.label}</Text>
                    </GradientCard>
                  ))}
                </View>
              </FadeInView>

              {/* Status Cards */}
              <FadeInView delay={130}>
                <View style={styles.statusRow}>
                  <GlassCard style={[styles.statusCard, { flex: 1 }]}>
                    <View style={styles.statusCardHeader}>
                      <Ionicons
                        name="shield-checkmark-outline"
                        size={18}
                        color={percentage >= 75 ? COLORS.green : COLORS.orange}
                      />
                      <StatusBadge
                        status={percentage >= 75 ? 'excellent' : 'warning'}
                        label={percentage >= 75 ? 'Good Standing' : 'At Risk'}
                      />
                    </View>
                    <Text style={[styles.statusCardTitle, { color: colors.primaryText }]}>
                      {percentage >= 75 ? 'Meeting Requirements' : 'Below 75% Threshold'}
                    </Text>
                    <Text style={[styles.statusCardSub, { color: colors.secondaryText }]}>
                      {percentage >= 75
                        ? 'You are meeting the 75% attendance threshold.'
                        : 'Your attendance needs improvement.'}
                    </Text>
                  </GlassCard>

                  <GlassCard style={[styles.statusCard, { flex: 1 }]}>
                    <View style={styles.statusCardHeader}>
                      <Ionicons name="stats-chart-outline" size={18} color={COLORS.blue} />
                      <Text style={[styles.monthPct, {
                        color: percentage >= 75 ? COLORS.green : COLORS.orange
                      }]}>{percentage}%</Text>
                    </View>
                    <Text style={[styles.statusCardTitle, { color: colors.primaryText }]}>Attendance</Text>
                    <Text style={[styles.statusCardSub, { color: colors.secondaryText }]}>
                      {present} of {total} classes attended
                    </Text>
                  </GlassCard>
                </View>
              </FadeInView>

              {/* Subject-wise Attendance */}
              <FadeInView delay={210}>
                <SectionHeader title="Subject Attendance" />
                {subjectData.length > 0 ? (
                  <GlassCard style={{ gap: 14 }}>
                    {subjectData.map((s, i) => (
                      <View key={i}>
                        <View style={styles.subjectRow}>
                          <Text
                            style={[styles.subjectName, { color: colors.primaryText }]}
                            numberOfLines={1}
                          >
                            {s.subject}
                          </Text>
                          <Text style={[
                            styles.subjectPct,
                            { color: s.percentage >= 75 ? COLORS.green : COLORS.orange }
                          ]}>
                            {s.percentage}%
                          </Text>
                        </View>
                        <View style={styles.subjectProgress}>
                          <ProgressBar
                            value={s.percentage}
                            colors={s.percentage >= 75
                              ? [COLORS.purple, COLORS.blue]
                              : [COLORS.orange, '#EA580C']}
                          />
                          <Text style={[styles.subjectCount, { color: colors.secondaryText }]}>
                            {s.present}/{s.total}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </GlassCard>
                ) : (
                  <GlassCard>
                    <View style={{ alignItems: 'center', padding: 20 }}>
                      <Ionicons name="book-outline" size={40} color={COLORS.text3} />
                      <Text style={{ color: colors.secondaryText, marginTop: 10, textAlign: 'center' }}>
                        No subject attendance data yet.{'\n'}Attendance will appear after classes.
                      </Text>
                    </View>
                  </GlassCard>
                )}
              </FadeInView>

              {/* Attendance History */}
              <FadeInView delay={370}>
                <View style={{
                  flexDirection: 'row', justifyContent: 'space-between',
                  alignItems: 'center', marginBottom: 12, marginTop: 20,
                }}>
                  <Text style={[styles.sectionTitle, { color: colors.primaryText }]}>
                    Attendance History
                  </Text>
                  <TouchableOpacity style={styles.refreshBtn} onPress={fetchRealData}>
                    <Ionicons name="refresh-outline" size={14} color={COLORS.purple} />
                    <Text style={styles.refreshText}>Refresh</Text>
                  </TouchableOpacity>
                </View>

                {records.length > 0 ? (
                  <GlassCard style={{ padding: 0, overflow: 'hidden' }}>
                    <View style={[
                      styles.tableHeader,
                      { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }
                    ]}>
                      <Text style={[styles.tableHeadText, { flex: 1.5 }]}>Date</Text>
                      <Text style={[styles.tableHeadText, { flex: 2 }]}>Subject</Text>
                      <Text style={[styles.tableHeadText, { flex: 1.5 }]}>Faculty</Text>
                      <Text style={[styles.tableHeadText, { flex: 1, textAlign: 'right' }]}>Status</Text>
                    </View>
                    {records.slice(0, 20).map((a, i) => (
                      <View
                        key={i}
                        style={[
                          styles.tableRow,
                          { borderTopWidth: i > 0 ? 1 : 0, borderTopColor: colors.borderColor }
                        ]}
                      >
                        <Text style={[styles.tableCell, { flex: 1.5, color: colors.secondaryText, fontSize: 11 }]}>
                          {a.date ? a.date.slice(5) : '--'}
                        </Text>
                        <Text
                          style={[styles.tableCell, { flex: 2, color: colors.primaryText, fontSize: 12 }]}
                          numberOfLines={1}
                        >
                          {(a.subjects as any)?.subject_name ?? 'Class'}
                        </Text>
                        <Text
                          style={[styles.tableCell, { flex: 1.5, color: colors.secondaryText, fontSize: 11 }]}
                          numberOfLines={1}
                        >
                          {(a.faculty as any)?.faculty_name ?? 'Faculty'}
                        </Text>
                        <View style={{ flex: 1, alignItems: 'flex-end' }}>
                          <StatusBadge status={a.status as any} />
                        </View>
                      </View>
                    ))}
                  </GlassCard>
                ) : (
                  <GlassCard>
                    <View style={{ alignItems: 'center', padding: 20 }}>
                      <Ionicons name="calendar-outline" size={40} color={COLORS.text3} />
                      <Text style={{ color: colors.secondaryText, marginTop: 10, textAlign: 'center' }}>
                        No attendance records yet.{'\n'}Records will appear after classes.
                      </Text>
                    </View>
                  </GlassCard>
                )}
              </FadeInView>

              {/* Dev Credit */}
              <FadeInView delay={450}>
                <View style={styles.devCredit}>
                  <Text style={styles.devLabel}>Developed by</Text>
                  <Text style={styles.devName}>John Dilip Kumar Vallamreddi</Text>
                  <Text style={styles.devRole}>Web Developer</Text>
                </View>
              </FadeInView>
            </>
          )}
        </View>
      </ScrollView>

      {/* Change Password Modal */}
      <Modal visible={pwModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: isDark ? COLORS.card : COLORS.lightCard }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.primaryText }]}>Change Password</Text>
              <TouchableOpacity onPress={() => setPwModal(false)}>
                <Ionicons name="close" size={22} color={colors.secondaryText} />
              </TouchableOpacity>
            </View>
            {[
              { label: 'Current Password', value: currentPw, set: setCurrentPw },
              { label: 'New Password', value: newPw, set: setNewPw },
              { label: 'Confirm Password', value: confirmPw, set: setConfirmPw },
            ].map(f => (
              <View key={f.label} style={{ marginBottom: 14 }}>
                <Text style={[styles.inputLabel, { color: colors.secondaryText }]}>{f.label}</Text>
                <TextInput
                  value={f.value}
                  onChangeText={f.set}
                  secureTextEntry
                  style={[
                    styles.input,
                    {
                      backgroundColor: isDark ? COLORS.card2 : '#f5f5f5',
                      color: colors.primaryText,
                      borderColor: colors.borderColor,
                    }
                  ]}
                />
              </View>
            ))}
            <PrimaryButton
              title="Update Password"
              onPress={handleSavePw}
              loading={saving}
              style={{ marginTop: 8 }}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  heroSection: { padding: 20, paddingTop: 56, paddingBottom: 20 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  heroAppName: { fontSize: 14, fontWeight: '700', color: 'rgba(255,255,255,0.6)', letterSpacing: 0.3 },
  heroActions: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  profileCard: { borderRadius: RADIUS.xxl, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: 'rgba(139,92,246,0.2)', overflow: 'hidden' },
  profileAvatar: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  profileAvatarText: { fontSize: 20, fontWeight: '800', color: '#fff' },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 17, fontWeight: '800', color: '#fff' },
  profileDept: { fontSize: 12, color: COLORS.gold, marginTop: 2 },
  profileMeta: { flexDirection: 'row', gap: 8, marginTop: 6 },
  profileTag: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(255,255,255,0.08)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full },
  profileTagText: { fontSize: 11, color: COLORS.text2 },
  overallAtt: { alignItems: 'center', minWidth: 60 },
  overallAttValue: { fontSize: 28, fontWeight: '800' },
  overallAttLabel: { fontSize: 10, color: COLORS.text2, marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
  content: { padding: 20 },
  loadingContainer: { alignItems: 'center', paddingVertical: 60 },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: 14, gap: 4 },
  statValue: { fontSize: 22, fontWeight: '800', color: '#fff' },
  statLabel: { fontSize: 9, color: 'rgba(255,255,255,0.65)', textAlign: 'center', textTransform: 'uppercase', letterSpacing: 0.3 },
  statusRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statusCard: { padding: 14, gap: 8 },
  statusCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  monthPct: { fontSize: 16, fontWeight: '800' },
  statusCardTitle: { fontSize: 13, fontWeight: '700' },
  statusCardSub: { fontSize: 11, lineHeight: 16 },
  subjectRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  subjectName: { fontSize: 13, fontWeight: '600', flex: 1 },
  subjectPct: { fontSize: 13, fontWeight: '800' },
  subjectProgress: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  subjectCount: { fontSize: 11, minWidth: 36, textAlign: 'right' },
  sectionTitle: { fontSize: 17, fontWeight: '700', letterSpacing: -0.3 },
  refreshBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(139,92,246,0.12)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.purple + '33' },
  refreshText: { color: COLORS.purple, fontSize: 12, fontWeight: '600' },
  tableHeader: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10 },
  tableHeadText: { fontSize: 10, fontWeight: '700', color: COLORS.text2, textTransform: 'uppercase', letterSpacing: 0.4 },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10 },
  tableCell: { fontSize: 13, fontWeight: '500' },
  devCredit: { alignItems: 'center', marginTop: 32, paddingTop: 20, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' },
  devLabel: { fontSize: 10, color: COLORS.text3, textTransform: 'uppercase', letterSpacing: 1 },
  devName: { fontSize: 13, color: COLORS.gold, fontWeight: '600', marginTop: 4 },
  devRole: { fontSize: 11, color: COLORS.text2, marginTop: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: RADIUS.xxl, borderTopRightRadius: RADIUS.xxl, padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 17, fontWeight: '700' },
  inputLabel: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 6 },
  input: { borderRadius: RADIUS.lg, borderWidth: 1, padding: 12, fontSize: 14 },
});
