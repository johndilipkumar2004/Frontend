import React, { useRef } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../utils/theme';
import { useTheme } from '../context/ThemeContext';

interface NavTab {
  key: string;
  label: string;
  icon: string;
  iconActive: string;
}

const ALL_TABS: NavTab[] = [
  { key: 'home', label: 'Home', icon: 'home-outline', iconActive: 'home' },
  { key: 'camera', label: 'Camera', icon: 'camera-outline', iconActive: 'camera' },
  { key: 'attendance', label: 'Attend', icon: 'calendar-outline', iconActive: 'calendar' },
  { key: 'analytics', label: 'Analytics', icon: 'bar-chart-outline', iconActive: 'bar-chart' },
  { key: 'profile', label: 'Profile', icon: 'person-outline', iconActive: 'person' },
];

interface BottomNavProps {
  activeTab: string;
  onTabPress: (tab: string) => void;
  role: 'admin' | 'faculty' | 'student';
  onCameraPress?: () => void;
}

function NavTabItem({ tab, isActive, isDark, colors, onPress }: any) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.85, duration: 80, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();
    onPress();
  };

  if (tab.key === 'camera') {
    return (
      <Animated.View style={[styles.cameraTabWrap, { transform: [{ scale }] }]}>
        <TouchableOpacity onPress={handlePress} activeOpacity={0.9}>
          <LinearGradient
            colors={[COLORS.purple, COLORS.blue]}
            style={styles.cameraBtn}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          >
            <Ionicons name="camera" size={24} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[styles.tabItem, { transform: [{ scale }] }]}>
      <TouchableOpacity onPress={handlePress} activeOpacity={0.7} style={styles.tabBtn}>
        {isActive && (
          <View style={styles.activeIndicator}>
            <LinearGradient colors={[COLORS.purple, COLORS.blue]} style={styles.activeDot} />
          </View>
        )}
        <Ionicons
          name={isActive ? tab.iconActive : tab.icon}
          size={22}
          color={isActive ? COLORS.purple : isDark ? COLORS.text3 : COLORS.lightText2}
        />
        <Text style={[
          styles.tabLabel,
          { color: isActive ? COLORS.purple : isDark ? COLORS.text3 : COLORS.lightText2 },
          isActive && styles.tabLabelActive,
        ]}>
          {tab.label}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function BottomNav({ activeTab, onTabPress, role, onCameraPress }: BottomNavProps) {
  const { isDark, colors } = useTheme();

  const tabs = role === 'faculty'
    ? ALL_TABS
    : ALL_TABS.filter(t => t.key !== 'camera');

  return (
    <View style={styles.container}>
      <View style={[
        styles.navBg,
        {
          backgroundColor: isDark ? 'rgba(26,26,26,0.97)' : 'rgba(255,255,255,0.97)',
          borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
        }
      ]}>
        {tabs.map(tab => (
          <NavTabItem
            key={tab.key}
            tab={tab}
            isActive={activeTab === tab.key}
            isDark={isDark}
            colors={colors}
            onPress={() => {
              if (tab.key === 'camera' && onCameraPress) {
                onCameraPress();
              } else {
                onTabPress(tab.key);
              }
            }}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
  },
  navBg: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: RADIUS.xxl,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
  },
  tabBtn: {
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 4,
    gap: 3,
    minWidth: 52,
  },
  activeIndicator: {
    position: 'absolute',
    top: -8,
    alignItems: 'center',
  },
  activeDot: {
    width: 20,
    height: 3,
    borderRadius: 2,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  tabLabelActive: {
    fontWeight: '700',
  },
  cameraTabWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: -8,
  },
  cameraBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.purple,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },
});
