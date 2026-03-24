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
  apiAdminDashboard,
  apiGetAdminFaculty,
  apiGetAdminStudents,
  apiGetRecentActivity,
  apiDepartmentStats,
  apiGetAdminClasses,
  apiDeleteFaculty,
  apiDeleteStudent,
  apiSendAnnouncement,
  apiAddFaculty,
  apiCreateClass,
} from '../utils/api';
import {
  GlassCard, GradientCard, AnimatedCounter,
  StatusBadge, SectionHeader, FadeInView, PrimaryButton,
} from '../components/UI';

const { width } = Dimensions.get('window');

// ─── Modal type ───────────────────────────────────────────────────────────────
type ModalType = 'none' | 'addFaculty' | 'announcement' | 'createClass';

export default function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const { user } = useAuth();
  const { isDark, colors } = useTheme();

  // ─── Data state ──────────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(true);
  const [dashStats, setDashStats] = useState<any>(null);
  const [faculty, setFaculty] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [activity, setActivity] = useState<any[]>([]);
  const [deptStats, setDeptStats] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);

  // ─── Modal state ─────────────────────────────────────────────────────────────
  const [activeModal, setActiveModal] = useState<ModalType>('none');
  const [modalLoading, setModalLoading] = useState(false);

  // Add Faculty form
  const [newFacultyName, setNewFacultyName] = useState('');
  const [newFacultyEmail, setNewFacultyEmail] = useState('');
  const [newFacultyDept, setNewFacultyDept] = useState('');

  // Announcement form
  const [announcementSubject, setAnnouncementSubject] = useState('');
  const [announcementMsg, setAnnouncementMsg] = useState('');

  // Create Class form
  const [newClassName, setNewClassName] = useState('');
  const [newClassCode, setNewClassCode] = useState('');

  // ─── Load all data ────────────────────────────────────────────────────────────
  useEffect(() => { loadData(); }, []);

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
      const [dashRes, facRes, stuRes, actRes, deptRes, clsRes] = await Promise.all([
        apiAdminDashboard(),
        apiGetAdminFaculty(),
        apiGetAdminStudents(),
        apiGetRecentActivity(),
        apiDepartmentStats(),
        apiGetAdminClasses(),
      ]);

      if (dashRes.data) setDashStats(dashRes.data);

      if (facRes.data) {
        const list = Array.isArray(facRes.data) ? facRes.data : facRes.data.faculty ?? [];
        setFaculty(list);
      }
      if (stuRes.data) {
        const list = Array.isArray(stuRes.data) ? stuRes.data : stuRes.data.students ?? [];
        setStudents(list);
      }
      if (actRes.data) {
        const list = Array.isArray(actRes.data) ? actRes.data : actRes.data.activity ?? actRes.data.activities ?? [];
        setActivity(list.slice(0, 10));
      }
      if (deptRes.data) {
        const list = Array.isArray(deptRes.data) ? deptRes.data : deptRes.data.departments ?? [];
        setDeptStats(list);
      }
      if (clsRes.data) {
        const list = Array.isArray(clsRes.data) ? clsRes.data : clsRes.data.classes ?? [];
        setClasses(list);
      }
    } catch (e) {
      console.error('Admin dashboard error:', e);
    } finally {
      setLoading(false);
    }
  };

  // ─── Derived stats ────────────────────────────────────────────────────────────
  const totalStudents = dashStats?.total_students ?? students.length;
  const totalFaculty = dashStats?.total_faculty ?? faculty.length;
  const totalClasses = dashStats?.total_classes ?? classes.length;
  const attendanceRate = dashStats?.attendance_rate ?? dashStats?.avg_attendance ?? 0;

  const STATS = [
    { label: 'Total Students', value: totalStudents, icon: 'people-outline', gradient: [COLORS.purple, '#6D28D9'], suffix: '' },
    { label: 'Total Faculty', value: totalFaculty, icon: 'school-outline', gradient: [COLORS.gold, '#D97706'], suffix: '' },
    { label: 'Total Classes', value: totalClasses, icon: 'book-outline', gradient: [COLORS.blue, '#1D4ED8'], suffix: '' },
    { label: 'Attendance Rate', value: Math.round(attendanceRate), icon: 'trending-up-outline', gradient: [COLORS.green, '#16A34A'], suffix: '%' },
  ];

  // ─── Delete faculty ───────────────────────────────────────────────────────────
  const handleDeleteFaculty = (f: any) => {
    const id = f.id ?? f.faculty_id;
    const name = f.faculty_name ?? f.name;
    Alert.alert('Remove Faculty', `Remove ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive',
        onPress: async () => {
          const res = await apiDeleteFaculty(id);
          if (res.error) { Alert.alert('Error', res.error); return; }
          setFaculty(prev => prev.filter(x => (x.id ?? x.faculty_id) !== id));
          Alert.alert('✅ Done', 'Faculty removed');
        },
      },
    ]);
  };

  // ─── Delete student ───────────────────────────────────────────────────────────
  const handleDeleteStudent = (s: any) => {
    const id = s.student_id ?? s.id;
    const name = s.student_name ?? s.name;
    Alert.alert('Remove Student', `Remove ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive',
        onPress: async () => {
          const res = await apiDeleteStudent(id);
          if (res.error) { Alert.alert('Error', res.error); return; }
          setStudents(prev => prev.filter(x => (x.student_id ?? x.id) !== id));
          Alert.alert('✅ Done', 'Student removed');
        },
      },
    ]);
  };

  // ─── Add faculty ──────────────────────────────────────────────────────────────
  const handleAddFaculty = async () => {
    if (!newFacultyName || !newFacultyEmail) { Alert.alert('Fill all fields'); return; }
    setModalLoading(true);
    const res = await apiAddFaculty({
      faculty_name: newFacultyName,
      email: newFacultyEmail,
      department: newFacultyDept,
      password_hash: 'faculty123',
    });
    setModalLoading(false);
    if (res.error) { Alert.alert('Error', res.error); return; }
    Alert.alert('✅ Faculty Added');
    setActiveModal('none');
    setNewFacultyName(''); setNewFacultyEmail(''); setNewFacultyDept('');
    loadData();
  };

  // ─── Send announcement ────────────────────────────────────────────────────────
  const handleAnnouncement = async () => {
    if (!announcementSubject || !announcementMsg) { Alert.alert('Fill all fields'); return; }
    setModalLoading(true);
    const res = await apiSendAnnouncement(announcementSubject, announcementMsg, 'all');
    setModalLoading(false);
    if (res.error) { Alert.alert('Error', res.error); return; }
    Alert.alert('✅ Announcement Sent');
    setActiveModal('none');
    setAnnouncementSubject(''); setAnnouncementMsg('');
  };

  // ─── Create class ─────────────────────────────────────────────────────────────
  const handleCreateClass = async () => {
    if (!newClassName || !newClassCode) { Alert.alert('Fill all fields'); return; }
    setModalLoading(true);
    const res = await apiCreateClass({ name: newClassName, code: newClassCode });
    setModalLoading(false);
    if (res.error) { Alert.alert('Error', res.error); return; }
    Alert.alert('✅ Class Created');
    setActiveModal('none');
    setNewClassName(''); setNewClassCode('');
    loadData();
  };

  const QUICK_ACTIONS = [
    { label: 'Add Faculty', icon: 'person-add-outline', color: COLORS.purple, onPress: () => setActiveModal('addFaculty') },
    { label: 'Create Class', icon: 'add-circle-outline', color: COLORS.green, onPress: () => setActiveModal('createClass') },
    { label: 'Announcement', icon: 'megaphone-outline', color: COLORS.gold, onPress: () => setActiveModal('announcement') },
    { label: 'Refresh', icon: 'refresh-outline', color: COLORS.blue, onPress: loadData },
  ];

  // ─── Loading ──────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.purple} />
        <Text style={{ color: colors.secondaryText, marginTop: 12, fontSize: 14 }}>Loading dashboard...</Text>
      </View>
    );
  }

  // ─── Render ───────────────────────────────────────────────────────────────────
  return (
    <>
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
              <TouchableOpacity style={styles.iconBtn} onPress={loadData}>
                <Ionicons name="refresh-outline" size={20} color={colors.primaryText} />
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
              <Text style={styles.adminName}>{user?.name ?? 'Admin'}</Text>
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
                  <GradientCard colors={s.gradient as any} style={styles.statCard}>
                    <Ionicons name={s.icon as any} size={22} color="rgba(255,255,255,0.8)" />
                    <AnimatedCounter value={s.value} suffix={s.suffix} style={styles.statValue} />
                    <Text style={styles.statLabel}>{s.label}</Text>
                  </GradientCard>
                </FadeInView>
              ))}
            </View>
          </FadeInView>

          {/* Quick Actions */}
          <FadeInView delay={200}>
            <SectionHeader title="Quick Actions" />
            <ScrollView
              horizontal showsHorizontalScrollIndicator={false}
              style={{ marginHorizontal: -20 }}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}
            >
              {QUICK_ACTIONS.map((a) => (
                <TouchableOpacity
                  key={a.label}
                  style={[styles.actionChip, { borderColor: a.color + '44' }]}
                  onPress={a.onPress}
                  activeOpacity={0.8}
                >
                  <View style={[styles.actionIconWrap, { backgroundColor: a.color + '22' }]}>
                    <Ionicons name={a.icon as any} size={18} color={a.color} />
                  </View>
                  <Text style={[styles.actionLabel, { color: a.color }]}>{a.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </FadeInView>

          {/* Faculty List — real data */}
          <FadeInView delay={280}>
            <SectionHeader title={`Faculty (${faculty.length})`} style={{ marginTop: 20 }} />
            <GlassCard style={{ padding: 0, overflow: 'hidden' }}>
              <View style={[styles.tableHeader, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }]}>
                <Text style={[styles.tableHeadText, { flex: 2 }]}>Name</Text>
                <Text style={[styles.tableHeadText, { flex: 1.5 }]}>Department</Text>
                <Text style={[styles.tableHeadText, { flex: 0.8, textAlign: 'right' }]}>Action</Text>
              </View>
              {faculty.length === 0 ? (
                <View style={styles.emptyRow}>
                  <Text style={[styles.emptyText, { color: colors.secondaryText }]}>No faculty found</Text>
                </View>
              ) : (
                faculty.map((f, i) => {
                  const name = f.faculty_name ?? f.name ?? 'Faculty';
                  const email = f.email ?? '';
                  const dept = f.department ?? f.dept ?? '-';
                  return (
                    <View
                      key={f.id ?? f.faculty_id ?? i}
                      style={[styles.tableRow, { borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.borderColor }]}
                    >
                      <View style={{ flex: 2, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <View style={[styles.miniAvatar, { backgroundColor: COLORS.purple + '33' }]}>
                          <Text style={{ fontSize: 12 }}>👨‍🏫</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.tableCell, { color: colors.primaryText }]} numberOfLines={1}>{name}</Text>
                          <Text style={[styles.tableSub, { color: colors.secondaryText }]} numberOfLines={1}>{email}</Text>
                        </View>
                      </View>
                      <Text style={[styles.tableCell, { flex: 1.5, color: colors.secondaryText, fontSize: 12 }]} numberOfLines={1}>{dept}</Text>
                      <TouchableOpacity
                        style={[styles.deleteBtn, { flex: 0.8, alignSelf: 'center' }]}
                        onPress={() => handleDeleteFaculty(f)}
                      >
                        <Text style={styles.deleteBtnText}>Remove</Text>
                      </TouchableOpacity>
                    </View>
                  );
                })
              )}
            </GlassCard>
          </FadeInView>

          {/* Student List — real data */}
          <FadeInView delay={360}>
            <SectionHeader title={`Students (${students.length})`} style={{ marginTop: 20 }} />
            <GlassCard style={{ padding: 0, overflow: 'hidden' }}>
              <View style={[styles.tableHeader, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }]}>
                <Text style={[styles.tableHeadText, { flex: 2 }]}>Student</Text>
                <Text style={[styles.tableHeadText, { flex: 1 }]}>Roll No.</Text>
                <Text style={[styles.tableHeadText, { flex: 1, textAlign: 'right' }]}>Att. %</Text>
              </View>
              {students.length === 0 ? (
                <View style={styles.emptyRow}>
                  <Text style={[styles.emptyText, { color: colors.secondaryText }]}>No students found</Text>
                </View>
              ) : (
                students.map((s, i) => {
                  const att = s.attendance_percentage ?? s.attendance ?? 0;
                  const attColor = att >= 90 ? COLORS.green : att >= 75 ? COLORS.blueLight : COLORS.orange;
                  const name = s.student_name ?? s.name ?? 'Student';
                  const roll = s.student_id ?? s.roll_number ?? '';
                  const dept = s.department ?? s.dept ?? '';
                  return (
                    <View
                      key={roll || i}
                      style={[styles.tableRow, { borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.borderColor }]}
                    >
                      <View style={{ flex: 2, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <View style={[styles.miniAvatar, { backgroundColor: COLORS.blue + '33' }]}>
                          <Text style={{ fontSize: 12 }}>🧑‍🎓</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.tableCell, { color: colors.primaryText }]} numberOfLines={1}>{name}</Text>
                          <Text style={[styles.tableSub, { color: colors.secondaryText }]} numberOfLines={1}>{dept}</Text>
                        </View>
                      </View>
                      <Text style={[styles.tableCell, { flex: 1, color: colors.secondaryText }]} numberOfLines={1}>{roll}</Text>
                      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6 }}>
                        <Text style={[styles.tableCell, { color: attColor, fontWeight: '700' }]}>{Math.round(att)}%</Text>
                        <TouchableOpacity onPress={() => handleDeleteStudent(s)}>
                          <Ionicons name="trash-outline" size={14} color={COLORS.red + 'aa'} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })
              )}
            </GlassCard>
          </FadeInView>

          {/* Recent Activity — real data */}
          <FadeInView delay={440}>
            <SectionHeader title="Recent Activity" style={{ marginTop: 20 }} />
            <GlassCard style={{ padding: 0, overflow: 'hidden' }}>
              <View style={[styles.tableHeader, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }]}>
                <Text style={[styles.tableHeadText, { flex: 2 }]}>Student</Text>
                <Text style={[styles.tableHeadText, { flex: 1 }]}>Class</Text>
                <Text style={[styles.tableHeadText, { flex: 1 }]}>Status</Text>
                <Text style={[styles.tableHeadText, { flex: 1 }]}>Time</Text>
              </View>
              {activity.length === 0 ? (
                <View style={styles.emptyRow}>
                  <Text style={[styles.emptyText, { color: colors.secondaryText }]}>No recent activity</Text>
                </View>
              ) : (
                activity.map((a, i) => {
                  const studentName = a.student ?? a.student_name ?? a.name ?? '-';
                  const cls = a.class ?? a.class_id ?? a.subject ?? '-';
                  const status = a.status ?? 'present';
                  const time = a.time ?? a.created_at?.slice(11, 16) ?? '-';
                  return (
                    <View
                      key={i}
                      style={[styles.tableRow, { borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.borderColor }]}
                    >
                      <Text style={[styles.tableCell, { flex: 2, color: colors.primaryText }]} numberOfLines={1}>{studentName}</Text>
                      <Text style={[styles.tableCell, { flex: 1, color: colors.secondaryText }]} numberOfLines={1}>{cls}</Text>
                      <View style={{ flex: 1 }}>
                        <StatusBadge status={status as any} />
                      </View>
                      <Text style={[styles.tableCell, { flex: 1, color: colors.secondaryText, fontSize: 11 }]}>{time}</Text>
                    </View>
                  );
                })
              )}
            </GlassCard>
          </FadeInView>

          {/* Dept Attendance — real data */}
          <FadeInView delay={520}>
            <SectionHeader title="Dept. Attendance" style={{ marginTop: 20 }} />
            <GlassCard>
              {deptStats.length === 0 ? (
                <Text style={[styles.emptyText, { color: colors.secondaryText, textAlign: 'center', paddingVertical: 12 }]}>
                  No department data
                </Text>
              ) : (
                deptStats.map((d, i) => {
                  const dept = d.dept ?? d.department ?? d.name ?? `Dept ${i + 1}`;
                  const pct = d.percentage ?? d.avg_percentage ?? d.attendance_rate ?? 0;
                  return (
                    <View key={dept} style={{ marginBottom: i === deptStats.length - 1 ? 0 : 14 }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                        <Text style={{ color: colors.primaryText, fontSize: 13, fontWeight: '600' }}>{dept}</Text>
                        <Text style={{
                          color: pct >= 85 ? COLORS.green : pct >= 75 ? COLORS.blueLight : COLORS.orange,
                          fontWeight: '700', fontSize: 13,
                        }}>{Math.round(pct)}%</Text>
                      </View>
                      <View style={{ height: 6, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 3, overflow: 'hidden' }}>
                        <LinearGradient
                          colors={[COLORS.purple, COLORS.blue]}
                          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                          style={{ width: `${Math.min(pct, 100)}%`, height: '100%' }}
                        />
                      </View>
                    </View>
                  );
                })
              )}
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

      {/* ── Add Faculty Modal ─────────────────────────────────────────────────── */}
      <Modal visible={activeModal === 'addFaculty'} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: isDark ? COLORS.card : '#fff' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.primaryText }]}>Add Faculty</Text>
              <TouchableOpacity onPress={() => setActiveModal('none')}>
                <Ionicons name="close" size={22} color={colors.secondaryText} />
              </TouchableOpacity>
            </View>
            {[
              { label: 'Full Name *', value: newFacultyName, set: setNewFacultyName, placeholder: 'Dr. John Smith' },
              { label: 'Email *', value: newFacultyEmail, set: setNewFacultyEmail, placeholder: 'john@university.edu' },
              { label: 'Department', value: newFacultyDept, set: setNewFacultyDept, placeholder: 'Computer Science' },
            ].map(f => (
              <View key={f.label} style={{ marginBottom: 12 }}>
                <Text style={[styles.inputLabel, { color: colors.secondaryText }]}>{f.label}</Text>
                <TextInput
                  value={f.value}
                  onChangeText={f.set}
                  placeholder={f.placeholder}
                  placeholderTextColor={colors.secondaryText}
                  style={[styles.input, { backgroundColor: isDark ? COLORS.card2 : '#f5f5f5', color: colors.primaryText, borderColor: colors.borderColor }]}
                />
              </View>
            ))}
            <Text style={[styles.hintText, { color: colors.secondaryText }]}>Default password: faculty123</Text>
            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setActiveModal('none')} style={[styles.cancelBtn, { borderColor: colors.borderColor }]}>
                <Text style={{ color: colors.secondaryText, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <PrimaryButton title="Add Faculty" onPress={handleAddFaculty} loading={modalLoading} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Create Class Modal ────────────────────────────────────────────────── */}
      <Modal visible={activeModal === 'createClass'} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: isDark ? COLORS.card : '#fff' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.primaryText }]}>Create Class</Text>
              <TouchableOpacity onPress={() => setActiveModal('none')}>
                <Ionicons name="close" size={22} color={colors.secondaryText} />
              </TouchableOpacity>
            </View>
            {[
              { label: 'Class Name *', value: newClassName, set: setNewClassName, placeholder: 'Data Structures' },
              { label: 'Class Code *', value: newClassCode, set: setNewClassCode, placeholder: 'CS301' },
            ].map(f => (
              <View key={f.label} style={{ marginBottom: 12 }}>
                <Text style={[styles.inputLabel, { color: colors.secondaryText }]}>{f.label}</Text>
                <TextInput
                  value={f.value}
                  onChangeText={f.set}
                  placeholder={f.placeholder}
                  placeholderTextColor={colors.secondaryText}
                  style={[styles.input, { backgroundColor: isDark ? COLORS.card2 : '#f5f5f5', color: colors.primaryText, borderColor: colors.borderColor }]}
                />
              </View>
            ))}
            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setActiveModal('none')} style={[styles.cancelBtn, { borderColor: colors.borderColor }]}>
                <Text style={{ color: colors.secondaryText, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <PrimaryButton title="Create Class" onPress={handleCreateClass} loading={modalLoading} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Announcement Modal ────────────────────────────────────────────────── */}
      <Modal visible={activeModal === 'announcement'} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: isDark ? COLORS.card : '#fff' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.primaryText }]}>Send Announcement</Text>
              <TouchableOpacity onPress={() => setActiveModal('none')}>
                <Ionicons name="close" size={22} color={colors.secondaryText} />
              </TouchableOpacity>
            </View>
            <Text style={[styles.inputLabel, { color: colors.secondaryText }]}>Subject *</Text>
            <TextInput
              value={announcementSubject}
              onChangeText={setAnnouncementSubject}
              placeholder="Announcement subject"
              placeholderTextColor={colors.secondaryText}
              style={[styles.input, { backgroundColor: isDark ? COLORS.card2 : '#f5f5f5', color: colors.primaryText, borderColor: colors.borderColor, marginBottom: 12 }]}
            />
            <Text style={[styles.inputLabel, { color: colors.secondaryText }]}>Message *</Text>
            <TextInput
              value={announcementMsg}
              onChangeText={setAnnouncementMsg}
              multiline
              numberOfLines={5}
              placeholder="Type your announcement..."
              placeholderTextColor={colors.secondaryText}
              style={[styles.input, { height: 120, backgroundColor: isDark ? COLORS.card2 : '#f5f5f5', color: colors.primaryText, borderColor: colors.borderColor }]}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setActiveModal('none')} style={[styles.cancelBtn, { borderColor: colors.borderColor }]}>
                <Text style={{ color: colors.secondaryText, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <PrimaryButton
                title="Send to All"
                onPress={handleAnnouncement}
                loading={modalLoading}
                style={{ flex: 1 }}
                icon={<Ionicons name="megaphone-outline" size={14} color="#fff" />}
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
  headerBrand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandEmoji: { fontSize: 24 },
  brandTitle: { fontSize: 16, fontWeight: '800', color: '#fff', letterSpacing: -0.3 },
  brandSub: { fontSize: 11, color: COLORS.text2 },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  adminInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarCircle: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(139,92,246,0.25)', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: COLORS.purple + '66' },
  adminName: { fontSize: 18, fontWeight: '800', color: '#fff' },
  adminRole: { fontSize: 12, color: COLORS.gold, marginTop: 2 },
  content: { padding: 20 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 },
  statCard: { width: (width - 50) / 2, minHeight: 110, gap: 6 },
  statValue: { fontSize: 28, fontWeight: '800', color: '#fff', marginTop: 4 },
  statLabel: { fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
  actionChip: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: RADIUS.full, borderWidth: 1, marginBottom: 16 },
  actionIconWrap: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: 13, fontWeight: '600' },
  tableHeader: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10 },
  tableHeadText: { fontSize: 11, fontWeight: '700', color: COLORS.text2, textTransform: 'uppercase', letterSpacing: 0.5 },
  tableRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  tableCell: { fontSize: 13, fontWeight: '500' },
  tableSub: { fontSize: 11, marginTop: 1 },
  miniAvatar: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  deleteBtn: { paddingHorizontal: 8, paddingVertical: 4, backgroundColor: 'rgba(239,68,68,0.12)', borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.red + '33', alignItems: 'center' },
  deleteBtnText: { color: COLORS.red, fontSize: 11, fontWeight: '600' },
  emptyRow: { paddingVertical: 20, alignItems: 'center' },
  emptyText: { fontSize: 13 },
  devCredit: { alignItems: 'center', marginTop: 32, paddingTop: 20, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' },
  devLabel: { fontSize: 10, color: COLORS.text3, textTransform: 'uppercase', letterSpacing: 1 },
  devName: { fontSize: 13, color: COLORS.gold, fontWeight: '600', marginTop: 4 },
  devRole: { fontSize: 11, color: COLORS.text2, marginTop: 2 },
  // Modals
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: RADIUS.xxl, borderTopRightRadius: RADIUS.xxl, padding: 24, maxHeight: '85%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 17, fontWeight: '700' },
  inputLabel: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  input: { borderRadius: RADIUS.lg, borderWidth: 1, padding: 12, fontSize: 14 },
  hintText: { fontSize: 11, marginBottom: 8, fontStyle: 'italic' },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 16 },
  cancelBtn: { flex: 0.5, alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.full, borderWidth: 1, paddingVertical: 14 },
});
