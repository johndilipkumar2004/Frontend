import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Switch, Modal, TextInput, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { GlassCard, FadeInView, PrimaryButton } from '../components/UI';

export default function ProfileScreen({ onLogout }: { onLogout: () => void }) {
  const { isDark, toggleTheme, colors } = useTheme();
  const { user } = useAuth();
  const [pwModal, setPwModal] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [saving, setSaving] = useState(false);
  const [notifs, setNotifs] = useState(true);
  const [biometric, setBiometric] = useState(false);

  const handleSavePw = async () => {
    if (!currentPw || !newPw || !confirmPw) { Alert.alert('Fill all fields'); return; }
    if (newPw !== confirmPw) { Alert.alert('Passwords do not match'); return; }
    setSaving(true);
    await new Promise(r => setTimeout(r, 1200));
    setSaving(false);
    Alert.alert('✅ Password Updated', 'Your password has been changed successfully.');
    setPwModal(false);
    setCurrentPw(''); setNewPw(''); setConfirmPw('');
  };

  const roleEmoji = { admin: '👨‍💼', faculty: '👩‍🏫', student: '🧑‍🎓' }[user?.role ?? 'student'];
  const roleLabel = { admin: 'Administrator', faculty: 'Faculty Member', student: 'Student' }[user?.role ?? 'student'];

  const INFO_FIELDS = [
    { label: 'Full Name', value: user?.name ?? '—', icon: 'person-outline' },
    { label: user?.role === 'student' ? 'Roll Number' : 'Email', value: (user as any)?.rollNumber ?? user?.email ?? '—', icon: user?.role === 'student' ? 'id-card-outline' : 'mail-outline' },
    { label: 'Department', value: (user as any)?.department ?? 'University Administration', icon: 'business-outline' },
    ...(user?.role === 'student' ? [{ label: 'Year', value: (user as any)?.year ?? '3rd Year', icon: 'school-outline' }] : []),
    ...(user?.role === 'student' ? [{ label: 'Parent Email', value: (user as any)?.parentEmail ?? '—', icon: 'mail-outline' }] : []),
  ];

  return (
    <>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* Hero */}
        <LinearGradient colors={['#1a0b2e', '#0d1b3e', '#111111']} style={styles.hero}>
          <Text style={styles.pageTitle}>Profile</Text>
          <View style={styles.avatarWrap}>
            <LinearGradient colors={[COLORS.purple, COLORS.blue]} style={styles.avatarBg} />
            <Text style={styles.avatarEmoji}>{roleEmoji}</Text>
          </View>
          <Text style={styles.profileName}>{user?.name ?? 'User'}</Text>
          <View style={styles.rolePill}>
            <Text style={styles.rolePillText}>{roleLabel}</Text>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          {/* Personal Info */}
          <FadeInView delay={80}>
            <Text style={[styles.sectionTitle, { color: colors.primaryText }]}>Personal Information</Text>
            <GlassCard style={{ gap: 0, padding: 0, overflow: 'hidden' }}>
              {INFO_FIELDS.map((f, i) => (
                <View
                  key={f.label}
                  style={[styles.infoRow, { borderTopWidth: i > 0 ? 1 : 0, borderTopColor: colors.borderColor }]}
                >
                  <View style={[styles.infoIconWrap, { backgroundColor: COLORS.purple + '22' }]}>
                    <Ionicons name={f.icon as any} size={16} color={COLORS.purple} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.infoLabel, { color: colors.secondaryText }]}>{f.label}</Text>
                    <Text style={[styles.infoValue, { color: colors.primaryText }]}>{f.value}</Text>
                  </View>
                  <Ionicons name="lock-closed-outline" size={14} color={colors.secondaryText} />
                </View>
              ))}
            </GlassCard>
          </FadeInView>

          {/* Settings */}
          <FadeInView delay={160}>
            <Text style={[styles.sectionTitle, { color: colors.primaryText, marginTop: 24 }]}>Settings</Text>
            <GlassCard style={{ gap: 0, padding: 0, overflow: 'hidden' }}>
              {[
                {
                  icon: 'moon-outline',
                  label: 'Dark Mode',
                  sub: 'Switch between dark and light theme',
                  color: COLORS.purple,
                  toggle: true,
                  value: isDark,
                  onToggle: toggleTheme,
                },
                {
                  icon: 'notifications-outline',
                  label: 'Push Notifications',
                  sub: 'Attendance alerts and reminders',
                  color: COLORS.blue,
                  toggle: true,
                  value: notifs,
                  onToggle: () => setNotifs(p => !p),
                },
                {
                  icon: 'finger-print-outline',
                  label: 'Biometric Auth',
                  sub: 'Use fingerprint to sign in',
                  color: COLORS.green,
                  toggle: true,
                  value: biometric,
                  onToggle: () => setBiometric(p => !p),
                },
              ].map((s, i) => (
                <View key={s.label} style={[styles.settingRow, { borderTopWidth: i > 0 ? 1 : 0, borderTopColor: colors.borderColor }]}>
                  <View style={[styles.infoIconWrap, { backgroundColor: s.color + '22' }]}>
                    <Ionicons name={s.icon as any} size={16} color={s.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.infoValue, { color: colors.primaryText }]}>{s.label}</Text>
                    <Text style={[styles.infoLabel, { color: colors.secondaryText }]}>{s.sub}</Text>
                  </View>
                  <Switch
                    value={s.value}
                    onValueChange={s.onToggle}
                    trackColor={{ false: 'rgba(255,255,255,0.1)', true: s.color + '66' }}
                    thumbColor={s.value ? s.color : '#666'}
                  />
                </View>
              ))}
            </GlassCard>
          </FadeInView>

          {/* Account Actions */}
          <FadeInView delay={240}>
            <Text style={[styles.sectionTitle, { color: colors.primaryText, marginTop: 24 }]}>Account</Text>
            <GlassCard style={{ gap: 0, padding: 0, overflow: 'hidden' }}>
              {[
                { icon: 'lock-closed-outline', label: 'Change Password', color: COLORS.gold, onPress: () => setPwModal(true) },
                { icon: 'shield-checkmark-outline', label: 'Privacy Policy', color: COLORS.blue, onPress: () => {} },
                { icon: 'help-circle-outline', label: 'Help & Support', color: COLORS.green, onPress: () => {} },
                { icon: 'document-text-outline', label: 'Terms of Service', color: COLORS.purple, onPress: () => {} },
              ].map((a, i) => (
                <TouchableOpacity key={a.label} onPress={a.onPress} style={[styles.actionRow, { borderTopWidth: i > 0 ? 1 : 0, borderTopColor: colors.borderColor }]} activeOpacity={0.7}>
                  <View style={[styles.infoIconWrap, { backgroundColor: a.color + '22' }]}>
                    <Ionicons name={a.icon as any} size={16} color={a.color} />
                  </View>
                  <Text style={[styles.infoValue, { color: colors.primaryText, flex: 1 }]}>{a.label}</Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.secondaryText} />
                </TouchableOpacity>
              ))}
            </GlassCard>
          </FadeInView>

          {/* Logout */}
          <FadeInView delay={320}>
            <TouchableOpacity onPress={onLogout} style={styles.logoutBtn} activeOpacity={0.8}>
              <LinearGradient colors={['rgba(239,68,68,0.15)', 'rgba(239,68,68,0.08)']} style={styles.logoutGrad}>
                <Ionicons name="log-out-outline" size={18} color={COLORS.red} />
                <Text style={styles.logoutText}>Sign Out</Text>
              </LinearGradient>
            </TouchableOpacity>
          </FadeInView>

          {/* Developer Credit */}
          <FadeInView delay={400}>
            <View style={styles.devCredit}>
              <Text style={styles.devLabel}>Developed by</Text>
              <Text style={styles.devName}>John Dilip Kumar Vallamreddi</Text>
              <Text style={styles.devRole}>Web Developer</Text>
              <Text style={styles.devVersion}>Smart Attendance AI v1.0.0</Text>
            </View>
          </FadeInView>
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
              { label: 'Confirm New Password', value: confirmPw, set: setConfirmPw },
            ].map(f => (
              <View key={f.label} style={{ marginBottom: 14 }}>
                <Text style={[styles.inputLabel, { color: colors.secondaryText }]}>{f.label}</Text>
                <TextInput
                  value={f.value}
                  onChangeText={f.set}
                  secureTextEntry
                  style={[styles.input, { backgroundColor: isDark ? COLORS.card2 : '#f5f5f5', color: colors.primaryText, borderColor: colors.borderColor }]}
                  placeholderTextColor={colors.secondaryText}
                />
              </View>
            ))}
            <PrimaryButton title="Update Password" onPress={handleSavePw} loading={saving} style={{ marginTop: 4 }} />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: { paddingTop: 60, paddingBottom: 32, alignItems: 'center', paddingHorizontal: 20 },
  pageTitle: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.5)', letterSpacing: 1, textTransform: 'uppercase', alignSelf: 'flex-start', marginBottom: 24 },
  avatarWrap: {
    width: 88, height: 88, borderRadius: 44,
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: COLORS.purple,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6, shadowRadius: 20, elevation: 12,
  },
  avatarBg: { ...StyleSheet.absoluteFillObject },
  avatarEmoji: { fontSize: 38, zIndex: 1 },
  profileName: { fontSize: 22, fontWeight: '800', color: '#fff', marginTop: 14, letterSpacing: -0.5 },
  rolePill: {
    marginTop: 8, paddingHorizontal: 14, paddingVertical: 5,
    backgroundColor: 'rgba(139,92,246,0.25)',
    borderRadius: RADIUS.full, borderWidth: 1,
    borderColor: COLORS.purple + '44',
  },
  rolePillText: { color: COLORS.purpleLight, fontSize: 12, fontWeight: '600' },
  content: { padding: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12, letterSpacing: -0.2 },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  settingRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  actionRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  infoIconWrap: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  infoLabel: { fontSize: 11, marginBottom: 2, fontWeight: '500' },
  infoValue: { fontSize: 14, fontWeight: '600' },
  logoutBtn: { marginTop: 16, borderRadius: RADIUS.xl, overflow: 'hidden', borderWidth: 1, borderColor: COLORS.red + '33' },
  logoutGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14 },
  logoutText: { color: COLORS.red, fontSize: 15, fontWeight: '700' },
  devCredit: { alignItems: 'center', marginTop: 32, paddingTop: 24, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)', gap: 3 },
  devLabel: { fontSize: 10, color: COLORS.text3, textTransform: 'uppercase', letterSpacing: 1 },
  devName: { fontSize: 13, color: COLORS.gold, fontWeight: '600' },
  devRole: { fontSize: 11, color: COLORS.text2 },
  devVersion: { fontSize: 10, color: COLORS.text3, marginTop: 4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalCard: { borderTopLeftRadius: RADIUS.xxl, borderTopRightRadius: RADIUS.xxl, padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 17, fontWeight: '700' },
  inputLabel: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 6 },
  input: { borderRadius: RADIUS.lg, borderWidth: 1, padding: 12, fontSize: 14 },
});
