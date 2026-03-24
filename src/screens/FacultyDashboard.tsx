import React, { useState, useEffect } from 'react';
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
  apiFacultyDashboard,
  apiGetFacultyClasses,
  apiGetFacultyStudents,
  apiGetFacultyAttendanceStats,
  apiWeeklyTrend,
  apiSendParentMessage,
} from '../utils/api';
import { GlassCard, GradientCard, AnimatedCounter, StatusBadge, SectionHeader, FadeInView, PrimaryButton } from '../components/UI';
import AICamera from './AICamera';

const { width } = Dimensions.get('window');

export default function FacultyDashboard({ onLogout }: { onLogout: () => void }) {
  const { user } = useAuth();
  const { isDark, colors } = useTheme();

  // UI state
  const [cameraVisible, setCameraVisible] = useState(false);
  const [messageModal, setMessageModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [msgSubject, setMsgSubject] = useState('Attendance Alert');
  const [msgBody, setMsgBody] = useState('');
  const [msgSending, setMsgSending] = useState(false);

  // Data state
  const [loading, setLoading] = useState(true);
  const [dashStats, setDashStats] = useState<any>(null);
  const [classes, setClasses] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [weeklyTrend, setWeeklyTrend] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);

  // Load all real data on mount
  useEffect(() => {
    loadData();
  }, []);

  // Re-fetch when app returns to foreground
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') loadData();
    });
    return () => sub.remove();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const facultyId = user?.id ?? '';

      // Load dashboard stats, classes, students, weekly trend in parallel
      const [dashRes, classRes, studRes, trendRes] = await Promise.all([
        apiFacultyDashboard(facultyId),
        apiGetFacultyClasses(facultyId),
        apiGetFacultyStudents(facultyId),
        apiWeeklyTrend(facultyId),
      ]);

      if (dashRes.data) setDashStats(dashRes.data);
      if (classRes.data) {
        const cls = Array.isArray(classRes.data) ? classRes.data : classRes.data.classes ?? [];
        setClasses(cls);
        if (cls.length > 0) setSelectedClassId(cls[0].id ?? cls[0].class_id);
      }
      if (studRes.data) {
        const studs = Array.isArray(studRes.data) ? studRes.data : studRes.data.students ?? [];
        setStudents(studs);
      }
      if (trendRes.data) {
        const trend = Array.isArray(trendRes.data) ? trendRes.data : trendRes.data.trend ?? [];
        setWeeklyTrend(trend);
      }
    } catch (e) {
      console.error('Dashboard load error:', e);
    } finally {
      setLoading(false);
    }
  };

  // Derived stats from real data
  const todayClassCount = dashStats?.today_classes ?? classes.length;
  const totalStudents = dashStats?.total_students ?? students.length;
  const attendanceRate = dashStats?.attendance_rate ?? dashStats?.avg_attendance ?? 0;

  const FACULTY_STATS = [
    { label: "Today's Classes", value: todayClassCount, icon: 'calendar-outline', gradient: [COLORS.purple, '#6D28D9'] },
    { label: 'Total Students', value: totalStudents, icon: 'people-outline', gradient: [COLORS.blue, '#1D4ED8'] },
    { label: 'Attendance Rate', value: Math.round(attendanceRate), icon: 'trending-up-outline', gradient: [COLORS.green, '#16A34A'], suffix: '%' },
  ];

  const fillTemplate = (student: any) => {
    if (!student) return;
    const name = student.student_name ?? student.name ?? 'Student';
    const roll = student.student_id ?? student.roll_number ?? student.rollNumber ?? '';
    setMsgBody(
      `Dear Parent,\n\nYour child ${name} (Roll ${roll}) was absent today.\n\nPlease ensure regular attendance for better academic performance.\n\nRegards,\nSmart Attendance AI System`
    );
  };

  const sendMessage = async () => {
    if (!selectedStudent) { Alert.alert('Select a student first'); return; }
    setMsgSending(true);
    try {
      const parentEmail = selectedStudent.parent_email ?? selectedStudent.parentEmail ?? '';
      const studentId = selectedStudent.student_id ?? selectedStudent.id ?? '';
      if (parentEmail) {
        await apiSendParentMessage({
          student_id: studentId,
          parent_email: parentEmail,
          subject: msgSubject,
          body: msgBody,
          send_email: true,
        });
      }
      Alert.alert('✅ Message Sent', 'Parent alert sent successfully!');
      setMessageModal(false);
      setMsgBody('');
      setSelectedStudent(null);
    } catch (e) {
      Alert.alert('Error', 'Failed to send message');
    } finally {
      setMsgSending(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.purple} />
        <Text style={{ color: colors.secondaryText, marginTop: 12, fontSize: 14 }}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Header */}
        <LinearGradient colors={['#0d1b3e', '#111111']} style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity style={styles.iconBtn} onPress={onLogout}>
              <Ionicons name="log-out-outline" size={18} color={COLORS.red} />
            </TouchableOpacity>
            <View style={styles.headerBrand}>
              <Text style={styles.brandTitle}>Smart Attendance AI</Text>
            </View>
            <TouchableOpacity style={styles.iconBtn} onPress={loadData}>
              <Ionicons name="refresh-outline" size={18} color={colors.primaryText} />
            </TouchableOpacity>
          </View>
          <View style={styles.facultyInfo}>
            <View style={styles.avatarCircle}>
              <Text style={{ fontSize: 26 }}>👨‍🏫</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.facultyName}>{user?.name ?? 'Faculty'}</Text>
              <Text style={styles.facultyDept}>{user?.department ?? 'Department'}</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* Stats */}
          <FadeInView delay={50}>
            <View style={styles.statsRow}>
              {FACULTY_STATS.map((s) => (
                <GradientCard key={s.label} colors={s.gradient as any} style={styles.statCard}>
                  <Ionicons name={s.icon as any} size={18} color="rgba(255,255,255,0.7)" />
                  <AnimatedCounter value={s.value} suffix={s.suffix ?? ''} style={styles.statValue} />
                  <Text style={styles.statLabel}>{s.label}</Text>
                </GradientCard>
              ))}
            </View>
          </FadeInView>

          {/* Quick Actions */}
          <FadeInView delay={120}>
            <SectionHeader title="Quick Actions" />
            <View style={styles.quickGrid}>
              {[
                { label: 'Start AI\nAttendance', icon: 'camera-outline', color: COLORS.purple, onPress: () => setCameraVisible(true) },
                { label: 'Manage\nStudents', icon: 'people-outline', color: COLORS.green },
                { label: 'View\nReports', icon: 'bar-chart-outline', color: COLORS.gold },
                { label: 'Parent\nMessage', icon: 'mail-outline', color: COLORS.purple, onPress: () => setMessageModal(true) },
                { label: 'Refresh\nData', icon: 'refresh-outline', color: COLORS.blue, onPress: loadData },
              ].map((a) => (
                <TouchableOpacity
                  key={a.label}
                  style={[styles.quickAction, { borderColor: a.color + '44' }]}
                  onPress={a.onPress}
                  activeOpacity={0.8}
                >
                  <View style={[styles.quickIconWrap, { backgroundColor: a.color + '22' }]}>
                    <Ionicons name={a.icon as any} size={22} color={a.color} />
                  </View>
                  <Text style={[styles.quickLabel, { color: colors.primaryText }]}>{a.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </FadeInView>

          {/* Today's Classes — real data */}
          <FadeInView delay={220}>
            <SectionHeader title="My Classes" />
            {classes.length === 0 ? (
              <GlassCard style={styles.emptyCard}>
                <Ionicons name="calendar-outline" size={32} color={COLORS.text2} />
                <Text style={[styles.emptyText, { color: colors.secondaryText }]}>No classes found</Text>
              </GlassCard>
            ) : (
              classes.map((cls) => {
                const classId = cls.id ?? cls.class_id ?? cls.subject_id ?? String(cls.name);
                const className = cls.name ?? cls.subject_name ?? cls.class_name ?? 'Class';
                const classTime = cls.time ?? cls.start_time ?? '--';
                const classDay = cls.day ?? cls.days ?? cls.schedule ?? '';
                const studentCount = cls.student_count ?? cls.total_students ?? cls.studentCount ?? 0;
                return (
                  <GlassCard key={classId} style={styles.classCard}>
                    <View style={styles.classHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.className, { color: colors.primaryText }]}>{className}</Text>
                        <View style={styles.classMeta}>
                          <Ionicons name="time-outline" size={12} color={COLORS.text2} />
                          <Text style={[styles.classMetaText, { color: colors.secondaryText }]}>{classTime}</Text>
                          <Ionicons name="people-outline" size={12} color={COLORS.text2} />
                          <Text style={[styles.classMetaText, { color: colors.secondaryText }]}>{studentCount} students</Text>
                        </View>
                      </View>
                      <TouchableOpacity
                        style={styles.startCamBtn}
                        onPress={() => { setSelectedClassId(classId); setCameraVisible(true); }}
                        activeOpacity={0.85}
                      >
                        <LinearGradient colors={[COLORS.purple, COLORS.blue]} style={styles.startCamBtnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                          <Ionicons name="camera-outline" size={14} color="#fff" />
                          <Text style={styles.startCamText}>Start</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                    {classDay ? (
                      <View style={styles.classDayTag}>
                        <Ionicons name="calendar-outline" size={11} color={COLORS.text3} />
                        <Text style={styles.classDayText}>{classDay}</Text>
                      </View>
                    ) : null}
                  </GlassCard>
                );
              })
            )}
          </FadeInView>

          {/* Students — real data */}
          <FadeInView delay={320}>
            <SectionHeader title="My Students" />
            {students.length === 0 ? (
              <GlassCard style={styles.emptyCard}>
                <Ionicons name="people-outline" size={32} color={COLORS.text2} />
                <Text style={[styles.emptyText, { color: colors.secondaryText }]}>No students found</Text>
              </GlassCard>
            ) : (
              <GlassCard style={{ padding: 0, overflow: 'hidden' }}>
                {students.map((s, i) => {
                  const att = s.attendance_percentage ?? s.attendance ?? 0;
                  const status = att >= 90 ? 'excellent' : att >= 75 ? 'good' : 'warning';
                  const name = s.student_name ?? s.name ?? 'Student';
                  const roll = s.student_id ?? s.roll_number ?? s.rollNumber ?? '';
                  return (
                    <View
                      key={roll || i}
                      style={[styles.studentRow, { borderTopWidth: i > 0 ? 1 : 0, borderTopColor: colors.borderColor }]}
                    >
                      <View style={[styles.miniAvatar, { backgroundColor: COLORS.purple + '33' }]}>
                        <Text style={{ fontSize: 14 }}>🧑‍🎓</Text>
                      </View>
                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <Text style={[styles.studentName, { color: colors.primaryText }]}>{name}</Text>
                        <Text style={[styles.studentRoll, { color: colors.secondaryText }]}>{roll}</Text>
                      </View>
                      <View style={{ alignItems: 'flex-end', gap: 4 }}>
                        <Text style={[styles.attPct, {
                          color: status === 'excellent' ? COLORS.green : status === 'good' ? COLORS.blueLight : COLORS.orange,
                        }]}>{Math.round(att)}%</Text>
                        <StatusBadge status={status} />
                      </View>
                    </View>
                  );
                })}
              </GlassCard>
            )}
          </FadeInView>

          {/* Weekly Trend — real data */}
          <FadeInView delay={400}>
            <SectionHeader title="Weekly Trend" style={{ marginTop: 20 }} />
            <GlassCard>
              {weeklyTrend.length === 0 ? (
                <Text style={[styles.emptyText, { color: colors.secondaryText, textAlign: 'center', paddingVertical: 20 }]}>
                  No trend data available
                </Text>
              ) : (
                <View style={styles.trendChart}>
                  {weeklyTrend.map((d, i) => {
                    const pct = d.percentage ?? d.avg_percentage ?? d.rate ?? 0;
                    const day = d.day ?? d.date ?? `D${i + 1}`;
                    return (
                      <View key={day} style={styles.trendBar}>
                        <Text style={[styles.trendPct, { color: COLORS.text2, fontSize: 10 }]}>{Math.round(pct)}%</Text>
                        <View style={styles.barTrack}>
                          <LinearGradient
                            colors={[COLORS.purple, COLORS.blue]}
                            style={[styles.barFill, { height: `${pct}%` }]}
                          />
                        </View>
                        <Text style={[styles.trendDay, { color: colors.secondaryText }]}>{String(day).slice(0, 3)}</Text>
                      </View>
                    );
                  })}
                </View>
              )}
            </GlassCard>
          </FadeInView>
        </View>
      </ScrollView>

      {/* AI Camera Modal */}
      <Modal visible={cameraVisible} animationType="slide" presentationStyle="fullScreen">
        <AICamera
          classId={selectedClassId ?? ''}
          facultyId={user?.id ?? ''}
          onClose={async () => {
            setCameraVisible(false);
            // Wait briefly for backend to commit the attendance record
            await new Promise(r => setTimeout(r, 800));
            loadData();
          }}
        />
      </Modal>

      {/* Parent Message Modal */}
      <Modal visible={messageModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: isDark ? COLORS.card : COLORS.lightCard }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.primaryText }]}>Send Parent Alert</Text>
              <TouchableOpacity onPress={() => setMessageModal(false)}>
                <Ionicons name="close" size={22} color={colors.secondaryText} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.inputLabel, { color: colors.secondaryText }]}>Select Student</Text>
            <View style={[styles.pickerWrap, { backgroundColor: isDark ? COLORS.card2 : '#f5f5f5', borderColor: colors.borderColor }]}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {students.map((s, idx) => {
                  const id = s.student_id ?? s.id ?? String(idx);
                  const name = s.student_name ?? s.name ?? 'Student';
                  const isSelected = selectedStudent?.student_id === id || selectedStudent?.id === id;
                  return (
                    <TouchableOpacity
                      key={id}
                      onPress={() => { setSelectedStudent(s); fillTemplate(s); }}
                      style={[
                        styles.studentChip,
                        {
                          backgroundColor: isSelected ? COLORS.purple + '33' : 'transparent',
                          borderColor: isSelected ? COLORS.purple : colors.borderColor,
                        },
                      ]}
                    >
                      <Text style={{ color: isSelected ? COLORS.purple : colors.secondaryText, fontSize: 12, fontWeight: '600' }}>
                        {name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            <Text style={[styles.inputLabel, { color: colors.secondaryText, marginTop: 12 }]}>Subject</Text>
            <TextInput
              value={msgSubject}
              onChangeText={setMsgSubject}
              style={[styles.msgInput, { backgroundColor: isDark ? COLORS.card2 : '#f5f5f5', color: colors.primaryText, borderColor: colors.borderColor }]}
            />

            <Text style={[styles.inputLabel, { color: colors.secondaryText, marginTop: 12 }]}>Message</Text>
            <TextInput
              value={msgBody}
              onChangeText={setMsgBody}
              multiline
              numberOfLines={6}
              style={[styles.msgInput, { height: 120, backgroundColor: isDark ? COLORS.card2 : '#f5f5f5', color: colors.primaryText, borderColor: colors.borderColor }]}
              placeholder="Select a student to auto-fill template..."
              placeholderTextColor={colors.secondaryText}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={() => setMessageModal(false)}
                style={[styles.cancelBtn, { borderColor: colors.borderColor }]}
              >
                <Text style={{ color: colors.secondaryText, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <PrimaryButton
                title="Send Alert"
                onPress={sendMessage}
                loading={msgSending}
                style={{ flex: 1 }}
                icon={<Ionicons name="send-outline" size={14} color="#fff" />}
              />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 20, paddingTop: 56, paddingBottom: 24 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  headerBrand: { alignItems: 'center' },
  brandTitle: { fontSize: 15, fontWeight: '700', color: '#fff' },
  iconBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  facultyInfo: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatarCircle: { width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(37,99,235,0.3)', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: COLORS.blue + '66' },
  facultyName: { fontSize: 19, fontWeight: '800', color: '#fff' },
  facultyDept: { fontSize: 12, color: COLORS.gold, marginTop: 2 },
  content: { padding: 20 },
  statsRow: { flexDirection: 'row', gap: 8, marginBottom: 24 },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: 14 },
  statValue: { fontSize: 22, fontWeight: '800', color: '#fff', marginTop: 4 },
  statLabel: { fontSize: 10, color: 'rgba(255,255,255,0.65)', textAlign: 'center', marginTop: 2 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  quickAction: { width: (width - 60) / 3, backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: RADIUS.xl, borderWidth: 1, padding: 14, alignItems: 'center', gap: 8 },
  quickIconWrap: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  quickLabel: { fontSize: 11, fontWeight: '600', textAlign: 'center' },
  classCard: { marginBottom: 12 },
  classHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  className: { fontSize: 14, fontWeight: '700' },
  classMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  classMetaText: { fontSize: 11, marginRight: 8 },
  startCamBtn: { borderRadius: RADIUS.full, overflow: 'hidden' },
  startCamBtnGrad: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8 },
  startCamText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  classDayTag: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  classDayText: { fontSize: 11, color: COLORS.text3 },
  emptyCard: { alignItems: 'center', paddingVertical: 24, gap: 8, marginBottom: 12 },
  emptyText: { fontSize: 13 },
  studentRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  miniAvatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  studentName: { fontSize: 13, fontWeight: '600' },
  studentRoll: { fontSize: 11, marginTop: 1 },
  attPct: { fontSize: 14, fontWeight: '800' },
  trendChart: { flexDirection: 'row', alignItems: 'flex-end', height: 100, gap: 8 },
  trendBar: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  trendPct: { fontSize: 9, marginBottom: 2 },
  barTrack: { flex: 1, width: '100%', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 4, overflow: 'hidden', justifyContent: 'flex-end' },
  barFill: { width: '100%', borderRadius: 4 },
  trendDay: { fontSize: 11, marginTop: 4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: RADIUS.xxl, borderTopRightRadius: RADIUS.xxl, padding: 24, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 17, fontWeight: '700' },
  inputLabel: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  pickerWrap: { borderRadius: RADIUS.lg, borderWidth: 1, padding: 8 },
  studentChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.full, borderWidth: 1, marginRight: 8 },
  msgInput: { borderRadius: RADIUS.lg, borderWidth: 1, padding: 12, fontSize: 14 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  cancelBtn: { flex: 0.5, alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.full, borderWidth: 1, paddingVertical: 14 },
});
