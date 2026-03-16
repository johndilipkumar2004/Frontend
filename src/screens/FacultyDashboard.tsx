import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Dimensions, Modal, TextInput, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../utils/theme';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { MOCK_CLASSES, MOCK_USERS, MOCK_WEEKLY_TREND } from '../data/mockData';
import { GlassCard, GradientCard, AnimatedCounter, StatusBadge, SectionHeader, FadeInView, PrimaryButton, ProgressBar } from '../components/UI';
import AICamera from './AICamera';

const { width } = Dimensions.get('window');

const FACULTY_STATS = [
  { label: "Today's Classes", value: 3, icon: 'calendar-outline', gradient: [COLORS.purple, '#6D28D9'] },
  { label: 'Total Students', value: 120, icon: 'people-outline', gradient: [COLORS.blue, '#1D4ED8'] },
  { label: 'Attendance Rate', value: 84, icon: 'trending-up-outline', gradient: [COLORS.green, '#16A34A'], suffix: '%' },
];

export default function FacultyDashboard({ onLogout }: { onLogout: () => void }) {
  const { user } = useAuth();
  const { isDark, colors } = useTheme();
  const [cameraVisible, setCameraVisible] = useState(false);
  const [messageModal, setMessageModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [msgSubject, setMsgSubject] = useState('Attendance Alert');
  const [msgBody, setMsgBody] = useState('');
  const [msgSending, setMsgSending] = useState(false);

  const myClasses = MOCK_CLASSES.filter(c => c.faculty === 'fac-001');
  const students = MOCK_USERS.students;

  const fillTemplate = () => {
    const stu = MOCK_USERS.students.find(s => s.rollNumber === selectedStudent);
    if (!stu) return;
    setMsgBody(`Dear Parent,\n\nYour child ${stu.name} (Roll ${stu.rollNumber}) was absent today in Data Structures class.\n\nPlease ensure regular attendance for better academic performance.\n\nRegards,\nSmart Attendance AI System`);
  };

  const sendMessage = async () => {
    if (!selectedStudent) { Alert.alert('Select a student first'); return; }
    setMsgSending(true);
    await new Promise(r => setTimeout(r, 1500));
    setMsgSending(false);
    Alert.alert('✅ Message Sent', 'Parent alert sent successfully!');
    setMessageModal(false);
    setMsgBody('');
  };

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
            <TouchableOpacity style={styles.iconBtn}>
              <Ionicons name="notifications-outline" size={18} color={colors.primaryText} />
            </TouchableOpacity>
          </View>
          <View style={styles.facultyInfo}>
            <View style={styles.avatarCircle}>
              <Text style={{ fontSize: 26 }}>👩‍🏫</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.facultyName}>{user?.name ?? 'Prof. Anita Sharma'}</Text>
              <Text style={styles.facultyDept}>{user?.department ?? 'Computer Science'}</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* Stats */}
          <FadeInView delay={50}>
            <View style={styles.statsRow}>
              {FACULTY_STATS.map((s, i) => (
                <GradientCard key={s.label} colors={s.gradient} style={styles.statCard}>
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
                { label: 'Add Student\nPhotos', icon: 'images-outline', color: COLORS.blue },
                { label: 'Manage\nStudents', icon: 'people-outline', color: COLORS.green },
                { label: 'View\nReports', icon: 'bar-chart-outline', color: COLORS.gold },
                { label: 'Parent\nMessage', icon: 'mail-outline', color: COLORS.purple, onPress: () => setMessageModal(true) },
              ].map((a) => (
                <TouchableOpacity key={a.label} style={[styles.quickAction, { borderColor: a.color + '44' }]} onPress={a.onPress} activeOpacity={0.8}>
                  <View style={[styles.quickIconWrap, { backgroundColor: a.color + '22' }]}>
                    <Ionicons name={a.icon as any} size={22} color={a.color} />
                  </View>
                  <Text style={[styles.quickLabel, { color: colors.primaryText }]}>{a.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </FadeInView>

          {/* Today's Classes */}
          <FadeInView delay={220}>
            <SectionHeader title="Today's Classes" />
            {myClasses.map((cls) => (
              <GlassCard key={cls.id} style={styles.classCard}>
                <View style={styles.classHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.className, { color: colors.primaryText }]}>{cls.name}</Text>
                    <View style={styles.classMeta}>
                      <Ionicons name="time-outline" size={12} color={COLORS.text2} />
                      <Text style={[styles.classMetaText, { color: colors.secondaryText }]}>{cls.time}</Text>
                      <Ionicons name="people-outline" size={12} color={COLORS.text2} />
                      <Text style={[styles.classMetaText, { color: colors.secondaryText }]}>{cls.studentCount} students</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={styles.startCamBtn}
                    onPress={() => setCameraVisible(true)}
                    activeOpacity={0.85}
                  >
                    <LinearGradient colors={[COLORS.purple, COLORS.blue]} style={styles.startCamBtnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                      <Ionicons name="camera-outline" size={14} color="#fff" />
                      <Text style={styles.startCamText}>Start</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
                <View style={styles.classDayTag}>
                  <Ionicons name="calendar-outline" size={11} color={COLORS.text3} />
                  <Text style={styles.classDayText}>{cls.day}</Text>
                </View>
              </GlassCard>
            ))}
          </FadeInView>

          {/* Students */}
          <FadeInView delay={320}>
            <SectionHeader title="My Students" action="View All" />
            <GlassCard style={{ padding: 0, overflow: 'hidden' }}>
              {MOCK_USERS.students.map((s, i) => {
                const status = s.attendance >= 90 ? 'excellent' : s.attendance >= 75 ? 'good' : 'warning';
                return (
                  <View key={s.id} style={[styles.studentRow, { borderTopWidth: i > 0 ? 1 : 0, borderTopColor: colors.borderColor }]}>
                    <View style={[styles.miniAvatar, { backgroundColor: COLORS.purple + '33' }]}>
                      <Text style={{ fontSize: 14 }}>🧑‍🎓</Text>
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={[styles.studentName, { color: colors.primaryText }]}>{s.name}</Text>
                      <Text style={[styles.studentRoll, { color: colors.secondaryText }]}>{s.rollNumber}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 4 }}>
                      <Text style={[styles.attPct, { color: status === 'excellent' ? COLORS.green : status === 'good' ? COLORS.blueLight : COLORS.orange }]}>{s.attendance}%</Text>
                      <StatusBadge status={status} />
                    </View>
                  </View>
                );
              })}
            </GlassCard>
          </FadeInView>

          {/* Attendance Trend */}
          <FadeInView delay={400}>
            <SectionHeader title="Weekly Trend" style={{ marginTop: 20 }} />
            <GlassCard>
              <View style={styles.trendChart}>
                {MOCK_WEEKLY_TREND.map((d, i) => (
                  <View key={d.day} style={styles.trendBar}>
                    <Text style={[styles.trendPct, { color: COLORS.text2, fontSize: 10 }]}>{d.percentage}%</Text>
                    <View style={styles.barTrack}>
                      <LinearGradient
                        colors={[COLORS.purple, COLORS.blue]}
                        style={[styles.barFill, { height: `${d.percentage}%` }]}
                      />
                    </View>
                    <Text style={[styles.trendDay, { color: colors.secondaryText }]}>{d.day}</Text>
                  </View>
                ))}
              </View>
            </GlassCard>
          </FadeInView>
        </View>
      </ScrollView>

      {/* AI Camera Modal */}
      <Modal visible={cameraVisible} animationType="slide" presentationStyle="fullScreen">
        <AICamera onClose={() => setCameraVisible(false)} />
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
                {MOCK_USERS.students.map(s => (
                  <TouchableOpacity
                    key={s.id}
                    onPress={() => { setSelectedStudent(s.rollNumber); fillTemplate(); }}
                    style={[styles.studentChip, { backgroundColor: selectedStudent === s.rollNumber ? COLORS.purple + '33' : 'transparent', borderColor: selectedStudent === s.rollNumber ? COLORS.purple : colors.borderColor }]}
                  >
                    <Text style={{ color: selectedStudent === s.rollNumber ? COLORS.purple : colors.secondaryText, fontSize: 12, fontWeight: '600' }}>{s.name}</Text>
                  </TouchableOpacity>
                ))}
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
              multiline numberOfLines={6}
              style={[styles.msgInput, { height: 120, backgroundColor: isDark ? COLORS.card2 : '#f5f5f5', color: colors.primaryText, borderColor: colors.borderColor }]}
              placeholder="Type your message..."
              placeholderTextColor={colors.secondaryText}
            />

            <TouchableOpacity onPress={fillTemplate} style={styles.templateBtn}>
              <Ionicons name="document-text-outline" size={14} color={COLORS.blue} />
              <Text style={{ color: COLORS.blue, fontSize: 12, fontWeight: '600' }}>Use Template</Text>
            </TouchableOpacity>

            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setMessageModal(false)} style={[styles.cancelBtn, { borderColor: colors.borderColor }]}>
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
  quickAction: {
    width: (width - 60) / 3,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
    gap: 8,
  },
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
  templateBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  cancelBtn: { flex: 0.5, alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.full, borderWidth: 1, paddingVertical: 14 },
});
