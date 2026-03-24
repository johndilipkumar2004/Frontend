import 'react-native-url-polyfill/auto';
import React, { useState } from 'react';
import { View, StyleSheet, Modal, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import SplashScreen from './src/screens/SplashScreen';
import LoginScreen from './src/screens/LoginScreen';
import AdminDashboard from './src/screens/AdminDashboard';
import FacultyDashboard from './src/screens/FacultyDashboard';
import StudentDashboard from './src/screens/StudentDashboard';
import AttendanceScreen from './src/screens/AttendanceScreen';
import AnalyticsScreen from './src/screens/AnalyticsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import AICamera from './src/screens/AICamera';
import BottomNav from './src/components/BottomNav';

type AppScreen = 'splash' | 'login' | 'app';
type AppTab = 'home' | 'attendance' | 'analytics' | 'profile';

function AppContent() {
  const { role, logout } = useAuth();
  const { colors } = useTheme();
  const [screen, setScreen] = useState<AppScreen>('splash');
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [cameraVisible, setCameraVisible] = useState(false);

  const handleLogout = () => {
    logout();
    setScreen('login');
    setActiveTab('home');
  };

  const renderHome = () => {
    if (role === 'admin') return <AdminDashboard onLogout={handleLogout} />;
    if (role === 'faculty') return <FacultyDashboard onLogout={handleLogout} />;
    return <StudentDashboard onLogout={handleLogout} />;
  };

  const renderTab = () => {
    switch (activeTab) {
      case 'attendance': return <AttendanceScreen />;
      case 'analytics': return <AnalyticsScreen role={role ?? 'student'} />;
      case 'profile': return <ProfileScreen onLogout={handleLogout} />;
      default: return renderHome();
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      {screen === 'splash' && (
        <SplashScreen onFinish={() => setScreen('login')} />
      )}
      {screen === 'login' && (
        <LoginScreen
          onLogin={() => setScreen('app')}
          onBack={() => setScreen('splash')}
        />
      )}
      {screen === 'app' && (
        <View style={{ flex: 1 }}>
          {renderTab()}
          <BottomNav
            activeTab={activeTab}
            onTabPress={(tab) => setActiveTab(tab as AppTab)}
            role={role ?? 'student'}
            onCameraPress={() => setCameraVisible(true)}
          />
          <Modal
            visible={cameraVisible}
            animationType="slide"
            presentationStyle="fullScreen"
          >
            <AICamera
              classId=""
              facultyId=""
              onClose={() => setCameraVisible(false)}
            />
          </Modal>
        </View>
      )}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
