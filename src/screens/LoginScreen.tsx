import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  Animated, KeyboardAvoidingView, Platform, ScrollView,
  Dimensions, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, GRADIENTS } from '../utils/theme';
import { useAuth } from '../context/AuthContext';
import { PrimaryButton, FadeInView } from '../components/UI';

const { width } = Dimensions.get('window');
type Role = 'student' | 'faculty' | 'admin';

interface LoginScreenProps {
  onLogin: () => void;
  onBack: () => void;
}

export default function LoginScreen({ onLogin, onBack }: LoginScreenProps) {
  const [role, setRole] = useState<Role>('student');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const tabAnim = useRef(new Animated.Value(0)).current;
  const { login, isLoading } = useAuth();

  const roles: Role[] = ['student', 'faculty', 'admin'];
  const roleIcons: Record<Role, string> = { student: '🎓', faculty: '👨‍🏫', admin: '⚙️' };
  const rolePlaceholders: Record<Role, string> = {
    student: 'Roll Number (e.g. 21CS045)',
    faculty: 'Email Address',
    admin: 'Email Address',
  };

  const handleRoleChange = (newRole: Role) => {
    const idx = roles.indexOf(newRole);
    Animated.spring(tabAnim, { toValue: idx, tension: 60, friction: 10, useNativeDriver: false }).start();
    setRole(newRole);
    setIdentifier('');
    setPassword('');
    setError('');
  };

  const handleLogin = async () => {
    if (!identifier.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }
    const success = await login(identifier.trim(), password, role);
    if (success) {
      onLogin();
    } else {
      setError('Invalid credentials. Please try again.');
    }
  };

  const fillDemo = () => {
    const demos: Record<Role, { id: string; pw: string }> = {
      student: { id: '21CS045', pw: 'student123' },
      faculty: { id: 'anita@university.edu', pw: 'faculty123' },
      admin: { id: 'admin@university.edu', pw: 'admin123' },
    };
    setIdentifier(demos[role].id);
    setPassword(demos[role].pw);
    setError('');
  };

  const tabIndicatorLeft = tabAnim.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [4, (width - 48) / 3 + 4, ((width - 48) / 3) * 2 + 4],
  });

  return (
    <LinearGradient colors={GRADIENTS.loginBg as any} style={styles.container}>
      {/* Ambient orbs */}
      <View style={[styles.orb, { top: -60, left: -60, backgroundColor: COLORS.purple, width: 200, height: 200 }]} />
      <View style={[styles.orb, { bottom: 100, right: -40, backgroundColor: COLORS.blue, width: 160, height: 160 }]} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          {/* Header */}
          <FadeInView style={styles.header}>
            <TouchableOpacity onPress={onBack} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={20} color={COLORS.text2} />
            </TouchableOpacity>
            <View style={styles.headerLogo}>
              <Text style={styles.headerLogoEmoji}>🎓</Text>
            </View>
            <Text style={styles.headerTitle}>Smart Attendance AI</Text>
            <Text style={styles.headerSub}>Sign in to continue</Text>
          </FadeInView>

          {/* Role Tabs */}
          <FadeInView delay={100} style={styles.tabContainer}>
            <Animated.View style={[styles.tabIndicator, { left: tabIndicatorLeft, width: (width - 48) / 3 - 8 }]} />
            {roles.map(r => (
              <TouchableOpacity key={r} style={styles.tab} onPress={() => handleRoleChange(r)} activeOpacity={0.8}>
                <Text style={styles.tabEmoji}>{roleIcons[r]}</Text>
                <Text style={[styles.tabText, { color: role === r ? '#fff' : COLORS.text2 }]}>
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </FadeInView>

          {/* Form Card */}
          <FadeInView delay={200} style={styles.formCard}>
            <Text style={styles.formTitle}>
              {role === 'student' ? 'Student Login' : role === 'faculty' ? 'Faculty Login' : 'Admin Login'}
            </Text>

            {/* Identifier Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                {role === 'student' ? 'Roll Number' : 'Email Address'}
              </Text>
              <View style={styles.inputWrap}>
                <Ionicons
                  name={role === 'student' ? 'id-card-outline' : 'mail-outline'}
                  size={18} color={COLORS.text3} style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder={rolePlaceholders[role]}
                  placeholderTextColor={COLORS.text3}
                  value={identifier}
                  onChangeText={v => { setIdentifier(v); setError(''); }}
                  autoCapitalize="none"
                  keyboardType={role === 'student' ? 'default' : 'email-address'}
                />
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Password</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="lock-closed-outline" size={18} color={COLORS.text3} style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Enter your password"
                  placeholderTextColor={COLORS.text3}
                  value={password}
                  onChangeText={v => { setPassword(v); setError(''); }}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 4 }}>
                  <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={COLORS.text3} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Error */}
            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle-outline" size={14} color={COLORS.red} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {/* Forgot Password */}
            <TouchableOpacity style={styles.forgotWrap}>
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>

            {/* Login Button */}
            <PrimaryButton
              title={`Sign In as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
              onPress={handleLogin}
              loading={isLoading}
              style={{ marginTop: 8 }}
            />

            {/* Demo fill */}
            <TouchableOpacity onPress={fillDemo} style={styles.demoBtn}>
              <Ionicons name="flash-outline" size={14} color={COLORS.gold} />
              <Text style={styles.demoText}>Fill demo credentials</Text>
            </TouchableOpacity>

            {/* Security badge */}
            <View style={styles.securityBadge}>
              <Ionicons name="shield-checkmark-outline" size={14} color={COLORS.green} />
              <Text style={styles.securityText}>Protected by university-grade encryption</Text>
            </View>
          </FadeInView>

          {/* Footer links */}
          <FadeInView delay={350} style={styles.footer}>
            <TouchableOpacity><Text style={styles.footerLink}>Help Center</Text></TouchableOpacity>
            <Text style={styles.footerDot}>·</Text>
            <TouchableOpacity><Text style={styles.footerLink}>Terms of Use</Text></TouchableOpacity>
          </FadeInView>

        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 24, paddingTop: 60, paddingBottom: 40 },
  orb: {
    position: 'absolute',
    borderRadius: 999,
    opacity: 0.15,
  },
  header: { alignItems: 'center', marginBottom: 28 },
  backBtn: {
    alignSelf: 'flex-start',
    padding: 8,
    marginBottom: 8,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: RADIUS.full,
  },
  headerLogo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(139,92,246,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(139,92,246,0.3)',
  },
  headerLogoEmoji: { fontSize: 30 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  headerSub: { fontSize: 13, color: COLORS.text2, marginTop: 4 },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: RADIUS.full,
    padding: 4,
    marginBottom: 20,
    position: 'relative',
  },
  tabIndicator: {
    position: 'absolute',
    top: 4,
    height: '100%',
    marginVertical: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.purple,
    zIndex: 0,
    // subtract padding offset in real width
    height: 40,
    top: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 10,
    zIndex: 1,
  },
  tabEmoji: { fontSize: 14 },
  tabText: { fontSize: 13, fontWeight: '600' },
  formCard: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: RADIUS.xxl,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    marginBottom: 16,
  },
  formTitle: { fontSize: 17, fontWeight: '700', color: '#fff', marginBottom: 20 },
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 12, color: COLORS.text2, fontWeight: '600', marginBottom: 6, letterSpacing: 0.3, textTransform: 'uppercase' },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
  },
  inputIcon: { marginRight: 8 },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: '#fff',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(239,68,68,0.1)',
    padding: 10,
    borderRadius: RADIUS.md,
    marginBottom: 8,
  },
  errorText: { color: COLORS.red, fontSize: 12 },
  forgotWrap: { alignItems: 'flex-end', marginBottom: 8 },
  forgotText: { color: COLORS.purple, fontSize: 13, fontWeight: '500' },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
    padding: 10,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(245,158,11,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(245,158,11,0.2)',
  },
  demoText: { color: COLORS.gold, fontSize: 13, fontWeight: '500' },
  securityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 14,
    padding: 8,
    borderRadius: RADIUS.lg,
    backgroundColor: 'rgba(34,197,94,0.06)',
  },
  securityText: { color: COLORS.text2, fontSize: 11 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  footerLink: { color: COLORS.text2, fontSize: 13 },
  footerDot: { color: COLORS.text3 },
});
