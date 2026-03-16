import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Animated, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS } from '../utils/theme';

const { width, height } = Dimensions.get('window');

interface SplashScreenProps {
  onFinish: () => void;
}

export default function SplashScreen({ onFinish }: SplashScreenProps) {
  const logoScale = useRef(new Animated.Value(0.5)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(0.6)).current;
  const ringOpacity = useRef(new Animated.Value(0)).current;
  const ringRotation = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleY = useRef(new Animated.Value(30)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const dot1 = useRef(new Animated.Value(0.3)).current;
  const dot2 = useRef(new Animated.Value(0.3)).current;
  const dot3 = useRef(new Animated.Value(0.3)).current;
  const devOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Logo entrance
    Animated.parallel([
      Animated.spring(logoScale, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
      Animated.timing(logoOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();

    // Ring
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(ringOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(ringScale, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }),
      ]).start();
      Animated.loop(
        Animated.timing(ringRotation, { toValue: 1, duration: 3000, useNativeDriver: true })
      ).start();
    }, 300);

    // Title
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(titleOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(titleY, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]).start();
    }, 600);

    // Subtitle + dots
    setTimeout(() => {
      Animated.timing(subtitleOpacity, { toValue: 1, duration: 400, useNativeDriver: true }).start();
      const dotLoop = (dot: Animated.Value, delay: number) =>
        Animated.loop(Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.timing(dot, { toValue: 0.3, duration: 400, useNativeDriver: true }),
        ]));
      dotLoop(dot1, 0).start();
      dotLoop(dot2, 200).start();
      dotLoop(dot3, 400).start();
    }, 900);

    // Developer credit
    setTimeout(() => {
      Animated.timing(devOpacity, { toValue: 1, duration: 500, useNativeDriver: true }).start();
    }, 1200);

    // Redirect
    setTimeout(onFinish, 3000);
  }, []);

  const rotate = ringRotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <LinearGradient colors={GRADIENTS.splash as any} style={styles.container}>
      {/* Ambient glow */}
      <View style={styles.glow1} />
      <View style={styles.glow2} />

      {/* Logo area */}
      <View style={styles.logoArea}>
        {/* Rotating ring */}
        <Animated.View style={[
          styles.ring,
          { opacity: ringOpacity, transform: [{ scale: ringScale }, { rotate }] }
        ]}>
          <LinearGradient
            colors={[COLORS.purple, COLORS.cyan, COLORS.blue, COLORS.purple]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        {/* Inner circle */}
        <Animated.View style={[styles.logoCircle, { opacity: logoOpacity, transform: [{ scale: logoScale }] }]}>
          <LinearGradient
            colors={[COLORS.purple, COLORS.blue]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Text style={styles.logoEmoji}>🎓</Text>
        </Animated.View>
      </View>

      {/* Title */}
      <Animated.View style={{ opacity: titleOpacity, transform: [{ translateY: titleY }], alignItems: 'center' }}>
        <Text style={styles.appName}>Smart Attendance</Text>
        <Text style={styles.appNameAccent}>AI</Text>
      </Animated.View>

      {/* Subtitle */}
      <Animated.Text style={[styles.subtitle, { opacity: subtitleOpacity }]}>
        AI-powered attendance management system
      </Animated.Text>

      {/* Loading dots */}
      <View style={styles.dotsRow}>
        {[dot1, dot2, dot3].map((dot, i) => (
          <Animated.View key={i} style={[styles.dot, { opacity: dot }]} />
        ))}
      </View>

      {/* Developer credit */}
      <Animated.View style={[styles.devCredit, { opacity: devOpacity }]}>
        <Text style={styles.devLabel}>Developed by</Text>
        <Text style={styles.devName}>John Dilip Kumar Vallamreddi</Text>
        <Text style={styles.devRole}>Web Developer</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow1: {
    position: 'absolute',
    top: height * 0.2,
    left: width * 0.1,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: COLORS.purple,
    opacity: 0.12,
  },
  glow2: {
    position: 'absolute',
    bottom: height * 0.3,
    right: width * 0.05,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: COLORS.blue,
    opacity: 0.10,
  },
  logoArea: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  ring: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    overflow: 'hidden',
    // Create ring effect
    borderWidth: 3,
    borderColor: 'transparent',
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: COLORS.purple,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 20,
  },
  logoEmoji: {
    fontSize: 44,
  },
  appName: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -0.5,
    marginBottom: 2,
  },
  appNameAccent: {
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.purple,
    letterSpacing: -1,
    marginTop: -8,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.text2,
    marginTop: 10,
    letterSpacing: 0.3,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 40,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.purple,
  },
  devCredit: {
    position: 'absolute',
    bottom: 48,
    alignItems: 'center',
  },
  devLabel: {
    fontSize: 11,
    color: COLORS.text3,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  devName: {
    fontSize: 13,
    color: COLORS.gold,
    fontWeight: '600',
    marginTop: 4,
  },
  devRole: {
    fontSize: 11,
    color: COLORS.text2,
    marginTop: 2,
  },
});
