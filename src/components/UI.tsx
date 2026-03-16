import React, { useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Animated,
  ActivityIndicator, ViewStyle, TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { COLORS, RADIUS, SHADOWS } from '../utils/theme';

// ─── GlassCard ────────────────────────────────────────────────────────────────
interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
}
export function GlassCard({ children, style, onPress }: GlassCardProps) {
  const { isDark, colors } = useTheme();
  const Container: any = onPress ? TouchableOpacity : View;
  return (
    <Container
      onPress={onPress}
      activeOpacity={0.85}
      style={[
        styles.glassCard,
        {
          backgroundColor: isDark ? COLORS.card : COLORS.lightCard,
          borderColor: colors.borderColor,
        },
        SHADOWS.card,
        style,
      ]}
    >
      {children}
    </Container>
  );
}

// ─── GradientCard ─────────────────────────────────────────────────────────────
interface GradientCardProps {
  children: React.ReactNode;
  colors: string[];
  style?: ViewStyle;
  onPress?: () => void;
}
export function GradientCard({ children, colors: gc, style, onPress }: GradientCardProps) {
  const Container: any = onPress ? TouchableOpacity : View;
  return (
    <Container onPress={onPress} activeOpacity={0.85} style={[styles.gradientCard, style]}>
      <LinearGradient colors={gc as any} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
      {children}
    </Container>
  );
}

// ─── AnimatedCounter ──────────────────────────────────────────────────────────
interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  style?: TextStyle;
  duration?: number;
}
export function AnimatedCounter({ value, suffix = '', style, duration = 1500 }: AnimatedCounterProps) {
  const animVal = useRef(new Animated.Value(0)).current;
  const [display, setDisplay] = React.useState(0);

  useEffect(() => {
    animVal.setValue(0);
    const listener = animVal.addListener(({ value: v }) => setDisplay(Math.floor(v)));
    Animated.timing(animVal, { toValue: value, duration, useNativeDriver: false }).start();
    return () => animVal.removeListener(listener);
  }, [value]);

  return <Text style={style}>{display}{suffix}</Text>;
}

// ─── PrimaryButton ────────────────────────────────────────────────────────────
interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  gradientColors?: string[];
  style?: ViewStyle;
  icon?: React.ReactNode;
}
export function PrimaryButton({ title, onPress, loading, disabled, gradientColors = [COLORS.purple, COLORS.blue], style, icon }: PrimaryButtonProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true }).start();
  const handlePressOut = () => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={1}
      >
        <LinearGradient
          colors={disabled ? ['#444', '#333'] : gradientColors as any}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={styles.primaryButton}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              {icon}
              <Text style={styles.primaryButtonText}>{title}</Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── StatusBadge ──────────────────────────────────────────────────────────────
interface StatusBadgeProps {
  status: 'present' | 'absent' | 'excellent' | 'good' | 'warning';
  label?: string;
}
export function StatusBadge({ status, label }: StatusBadgeProps) {
  const config = {
    present: { bg: 'rgba(34,197,94,0.15)', text: COLORS.green, label: 'Present' },
    absent: { bg: 'rgba(239,68,68,0.15)', text: COLORS.red, label: 'Absent' },
    excellent: { bg: 'rgba(34,197,94,0.15)', text: COLORS.green, label: 'Excellent' },
    good: { bg: 'rgba(37,99,235,0.15)', text: COLORS.blueLight, label: 'Good' },
    warning: { bg: 'rgba(249,115,22,0.15)', text: COLORS.orange, label: 'Warning' },
  }[status];

  return (
    <View style={[styles.badge, { backgroundColor: config.bg }]}>
      <View style={[styles.badgeDot, { backgroundColor: config.text }]} />
      <Text style={[styles.badgeText, { color: config.text }]}>{label ?? config.label}</Text>
    </View>
  );
}

// ─── SectionHeader ────────────────────────────────────────────────────────────
interface SectionHeaderProps {
  title: string;
  action?: string;
  onAction?: () => void;
}
export function SectionHeader({ title, action, onAction }: SectionHeaderProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: colors.primaryText }]}>{title}</Text>
      {action && (
        <TouchableOpacity onPress={onAction}>
          <Text style={[styles.sectionAction, { color: COLORS.purple }]}>{action}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── ProgressBar ──────────────────────────────────────────────────────────────
interface ProgressBarProps {
  value: number;
  colors?: string[];
  height?: number;
  style?: ViewStyle;
}
export function ProgressBar({ value, colors: gc = [COLORS.purple, COLORS.blue], height = 6, style }: ProgressBarProps) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: value / 100, duration: 1000, useNativeDriver: false }).start();
  }, [value]);

  return (
    <View style={[styles.progressTrack, { height }, style]}>
      <Animated.View style={{ flex: 1, width: anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }}>
        <LinearGradient colors={gc as any} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} />
      </Animated.View>
    </View>
  );
}

// ─── FadeInView ───────────────────────────────────────────────────────────────
interface FadeInViewProps {
  children: React.ReactNode;
  delay?: number;
  style?: ViewStyle;
}
export function FadeInView({ children, delay = 0, style }: FadeInViewProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 500, delay, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 500, delay, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[{ opacity, transform: [{ translateY }] }, style]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  glassCard: {
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    padding: 16,
    overflow: 'hidden',
  },
  gradientCard: {
    borderRadius: RADIUS.xl,
    padding: 16,
    overflow: 'hidden',
  },
  primaryButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  sectionAction: {
    fontSize: 13,
    fontWeight: '600',
  },
  progressTrack: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 999,
    overflow: 'hidden',
    flex: 1,
  },
});
