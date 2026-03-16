import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated,
  Dimensions, ScrollView, SafeAreaView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../utils/theme';
import { FACE_DETECTION_STUDENTS } from '../data/mockData';
import { FadeInView } from '../components/UI';

const { width, height } = Dimensions.get('window');

interface AICameraProps {
  onClose: () => void;
}

export default function AICamera({ onClose }: AICameraProps) {
  const [scanning, setScanning] = useState(true);
  const [detected, setDetected] = useState(false);
  const [currentStudentIdx, setCurrentStudentIdx] = useState(0);
  const [markedStudents, setMarkedStudents] = useState<typeof FACE_DETECTION_STUDENTS>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [scanCount, setScanCount] = useState(0);

  const scanLine = useRef(new Animated.Value(0)).current;
  const borderAnim = useRef(new Animated.Value(0)).current;
  const successScale = useRef(new Animated.Value(0)).current;
  const successOpacity = useRef(new Animated.Value(0)).current;
  const counterScale = useRef(new Animated.Value(1)).current;

  // Scan line animation
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scanLine, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(scanLine, { toValue: 0, duration: 0, useNativeDriver: false }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  // Border color animation
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(borderAnim, { toValue: 1, duration: 1000, useNativeDriver: false }),
        Animated.timing(borderAnim, { toValue: 0, duration: 1000, useNativeDriver: false }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  // Auto-detect students
  useEffect(() => {
    if (currentStudentIdx >= FACE_DETECTION_STUDENTS.length) return;

    const timer = setTimeout(() => {
      setDetected(true);
      setTimeout(() => {
        const student = FACE_DETECTION_STUDENTS[currentStudentIdx];
        setMarkedStudents(prev => [...prev, student]);
        setScanCount(prev => prev + 1);
        setShowSuccess(true);

        // Counter pulse
        Animated.sequence([
          Animated.spring(counterScale, { toValue: 1.3, useNativeDriver: true }),
          Animated.spring(counterScale, { toValue: 1, useNativeDriver: true }),
        ]).start();

        // Success animation
        Animated.parallel([
          Animated.spring(successScale, { toValue: 1, tension: 60, useNativeDriver: true }),
          Animated.timing(successOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        ]).start();

        setTimeout(() => {
          Animated.parallel([
            Animated.timing(successScale, { toValue: 0, duration: 300, useNativeDriver: true }),
            Animated.timing(successOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
          ]).start();
          setShowSuccess(false);
          setDetected(false);
          setCurrentStudentIdx(prev => prev + 1);
        }, 2500);
      }, 1500);
    }, currentStudentIdx === 0 ? 1800 : 3500);

    return () => clearTimeout(timer);
  }, [currentStudentIdx]);

  const scanY = scanLine.interpolate({
    inputRange: [0, 1],
    outputRange: [-height * 0.18, height * 0.18],
  });

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: detected ? [COLORS.green, COLORS.green, COLORS.green] : [COLORS.purple, COLORS.blue, COLORS.purple],
  });

  const currentStudent = FACE_DETECTION_STUDENTS[currentStudentIdx];

  return (
    <View style={styles.container}>
      {/* Fake camera feed */}
      <LinearGradient
        colors={['#0a0a14', '#0d0d20', '#050510']}
        style={StyleSheet.absoluteFill}
      />

      {/* Grid lines */}
      <View style={styles.gridH1} />
      <View style={styles.gridH2} />
      <View style={styles.gridV1} />
      <View style={styles.gridV2} />

      {/* Noise overlay */}
      <View style={styles.noiseOverlay} />

      {/* Close button */}
      <SafeAreaView style={styles.topBar}>
        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
          <LinearGradient colors={['rgba(239,68,68,0.3)', 'rgba(239,68,68,0.15)']} style={styles.closeBtnGrad}>
            <Ionicons name="close" size={20} color={COLORS.red} />
          </LinearGradient>
        </TouchableOpacity>
        <View style={styles.topInfo}>
          <View style={[styles.statusDot, { backgroundColor: detected ? COLORS.green : COLORS.purple }]} />
          <Text style={styles.statusText}>{detected ? '✓ FACE DETECTED' : 'SCANNING...'}</Text>
        </View>
        <Animated.View style={[styles.counterBadge, { transform: [{ scale: counterScale }] }]}>
          <Text style={styles.counterText}>{markedStudents.length}</Text>
          <Text style={styles.counterLabel}>Marked</Text>
        </Animated.View>
      </SafeAreaView>

      {/* Instructions */}
      <View style={styles.instructions}>
        <View style={styles.instructionPill}>
          <Ionicons name="information-circle-outline" size={14} color={COLORS.text2} />
          <Text style={styles.instructionText}>Position student face in the frame</Text>
        </View>
      </View>

      {/* Detection frame */}
      <View style={styles.frameContainer}>
        <Animated.View style={[styles.detectionFrame, { borderColor }]}>
          {/* Corner decorations */}
          {[['topLeft', 0, 0], ['topRight', 0, undefined], ['bottomLeft', undefined, 0], ['bottomRight', undefined, undefined]].map(([pos, top, bottom]) => (
            <View key={pos as string} style={[
              styles.corner,
              typeof top === 'number' ? { top: -2 } : { bottom: -2 },
              pos === 'topRight' || pos === 'bottomRight' ? { right: -2 } : { left: -2 },
            ]}>
              <LinearGradient
                colors={detected ? [COLORS.green, COLORS.greenLight] : [COLORS.purple, COLORS.cyan]}
                style={{ width: 20, height: 3, borderRadius: 2 }}
              />
              <LinearGradient
                colors={detected ? [COLORS.green, COLORS.greenLight] : [COLORS.purple, COLORS.cyan]}
                style={{ width: 3, height: 20, borderRadius: 2, marginTop: -3, marginLeft: pos === 'topRight' || pos === 'bottomRight' ? 17 : 0 }}
              />
            </View>
          ))}

          {/* Scan line */}
          {!detected && (
            <Animated.View style={[styles.scanLine, { transform: [{ translateY: scanY }] }]}>
              <LinearGradient
                colors={['transparent', COLORS.purple + 'aa', COLORS.cyan + 'aa', 'transparent']}
                start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }}
                style={{ flex: 1, height: 2 }}
              />
            </Animated.View>
          )}

          {/* Detection success overlay */}
          {detected && (
            <View style={styles.detectedOverlay}>
              <LinearGradient
                colors={['rgba(34,197,94,0.08)', 'rgba(34,197,94,0.05)']}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.faceOutline} />
            </View>
          )}
        </Animated.View>

        {/* AI indicator */}
        <View style={styles.aiIndicator}>
          <LinearGradient colors={['rgba(0,0,0,0.8)', 'rgba(0,0,0,0.6)']} style={styles.aiIndicatorBg}>
            <View style={[styles.aiDot, { backgroundColor: detected ? COLORS.green : COLORS.purple }]} />
            <Text style={styles.aiText}>AI {detected ? 'DETECTED' : 'SCANNING'}</Text>
          </LinearGradient>
        </View>
      </View>

      {/* Recognition card */}
      {showSuccess && currentStudent && (
        <Animated.View style={[styles.recognitionCard, { opacity: successOpacity, transform: [{ scale: successScale }] }]}>
          <LinearGradient colors={['rgba(34,197,94,0.15)', 'rgba(34,197,94,0.05)']} style={styles.recognitionGrad} />
          <View style={styles.recognitionHeader}>
            <View style={styles.recognitionIcon}>
              <Ionicons name="checkmark-circle" size={28} color={COLORS.green} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.recogName}>{currentStudent.name}</Text>
              <Text style={styles.recogRoll}>{currentStudent.rollNumber}</Text>
            </View>
            <View style={styles.attendancePill}>
              <Ionicons name="checkmark" size={12} color="#fff" />
              <Text style={styles.attendancePillText}>Marked</Text>
            </View>
          </View>
          <View style={styles.confidenceRow}>
            <Text style={styles.confidenceLabel}>AI Confidence</Text>
            <Text style={styles.confidenceValue}>{currentStudent.confidence}%</Text>
          </View>
          <View style={styles.confidenceTrack}>
            <Animated.View style={[styles.confidenceFill, { width: `${currentStudent.confidence}%` }]}>
              <LinearGradient colors={[COLORS.green, COLORS.cyan]} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} />
            </Animated.View>
          </View>
        </Animated.View>
      )}

      {/* Marked students list */}
      {markedStudents.length > 0 && !showSuccess && (
        <FadeInView style={styles.markedList}>
          <Text style={styles.markedTitle}>Attendance Marked ({markedStudents.length})</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
            {markedStudents.map((s, i) => (
              <View key={i} style={styles.markedChip}>
                <Ionicons name="checkmark-circle" size={12} color={COLORS.green} />
                <Text style={styles.markedChipText}>{s.name.split(' ')[0]}</Text>
              </View>
            ))}
          </ScrollView>
        </FadeInView>
      )}

      {/* All done */}
      {currentStudentIdx >= FACE_DETECTION_STUDENTS.length && !showSuccess && (
        <FadeInView style={styles.allDoneCard}>
          <LinearGradient colors={['rgba(34,197,94,0.2)', 'rgba(34,197,94,0.08)']} style={styles.allDoneGrad} />
          <Text style={styles.allDoneEmoji}>🎉</Text>
          <Text style={styles.allDoneTitle}>Attendance Complete!</Text>
          <Text style={styles.allDoneSub}>{markedStudents.length} students marked present</Text>
          <TouchableOpacity onPress={onClose} style={styles.doneBtn}>
            <LinearGradient colors={[COLORS.green, '#16A34A']} style={styles.doneBtnGrad}>
              <Text style={styles.doneBtnText}>Done</Text>
            </LinearGradient>
          </TouchableOpacity>
        </FadeInView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gridH1: { position: 'absolute', top: '33%', left: 0, right: 0, height: 1, backgroundColor: 'rgba(255,255,255,0.03)' },
  gridH2: { position: 'absolute', top: '66%', left: 0, right: 0, height: 1, backgroundColor: 'rgba(255,255,255,0.03)' },
  gridV1: { position: 'absolute', left: '33%', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(255,255,255,0.03)' },
  gridV2: { position: 'absolute', left: '66%', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(255,255,255,0.03)' },
  noiseOverlay: { position: 'absolute', ...StyleSheet.absoluteFillObject, opacity: 0.03 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 16 },
  closeBtn: { borderRadius: RADIUS.full, overflow: 'hidden' },
  closeBtnGrad: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.red + '44' },
  topInfo: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.full, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  statusDot: { width: 7, height: 7, borderRadius: 3.5 },
  statusText: { color: '#fff', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  counterBadge: { alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.6)', padding: 8, borderRadius: RADIUS.md, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', minWidth: 52 },
  counterText: { color: COLORS.green, fontSize: 20, fontWeight: '800' },
  counterLabel: { color: COLORS.text2, fontSize: 9, fontWeight: '600', textTransform: 'uppercase' },
  instructions: { alignItems: 'center', marginTop: 12 },
  instructionPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.full, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  instructionText: { color: COLORS.text2, fontSize: 12 },
  frameContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  detectionFrame: {
    width: width * 0.72,
    height: width * 0.72,
    borderWidth: 2,
    borderRadius: RADIUS.xl,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  corner: { position: 'absolute' },
  scanLine: {
    position: 'absolute',
    left: 0, right: 0,
    height: 2,
    alignItems: 'stretch',
  },
  detectedOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  faceOutline: {
    width: width * 0.35,
    height: width * 0.42,
    borderRadius: width * 0.18,
    borderWidth: 2,
    borderColor: COLORS.green + '88',
  },
  aiIndicator: { position: 'absolute', bottom: -18 },
  aiIndicatorBg: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 6, borderRadius: RADIUS.full, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  aiDot: { width: 6, height: 6, borderRadius: 3 },
  aiText: { color: '#fff', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  recognitionCard: {
    position: 'absolute',
    bottom: 180,
    left: 20, right: 20,
    borderRadius: RADIUS.xxl,
    padding: 18,
    backgroundColor: 'rgba(15,15,25,0.9)',
    borderWidth: 1,
    borderColor: COLORS.green + '44',
    overflow: 'hidden',
  },
  recognitionGrad: { ...StyleSheet.absoluteFillObject },
  recognitionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  recognitionIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(34,197,94,0.15)', alignItems: 'center', justifyContent: 'center' },
  recogName: { color: '#fff', fontSize: 15, fontWeight: '700' },
  recogRoll: { color: COLORS.text2, fontSize: 12, marginTop: 2 },
  attendancePill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.green, paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full },
  attendancePillText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  confidenceRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  confidenceLabel: { color: COLORS.text2, fontSize: 12 },
  confidenceValue: { color: COLORS.green, fontSize: 12, fontWeight: '700' },
  confidenceTrack: { height: 6, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 3, overflow: 'hidden' },
  confidenceFill: { height: '100%', borderRadius: 3, overflow: 'hidden' },
  markedList: {
    position: 'absolute',
    bottom: 100,
    left: 20, right: 20,
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderRadius: RADIUS.xl,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  markedTitle: { color: COLORS.text2, fontSize: 12, fontWeight: '600' },
  markedChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(34,197,94,0.15)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.full, marginRight: 8, borderWidth: 1, borderColor: COLORS.green + '44' },
  markedChipText: { color: COLORS.green, fontSize: 12, fontWeight: '600' },
  allDoneCard: {
    position: 'absolute',
    bottom: 80,
    left: 20, right: 20,
    borderRadius: RADIUS.xxl,
    padding: 24,
    backgroundColor: 'rgba(10,20,10,0.95)',
    borderWidth: 1,
    borderColor: COLORS.green + '44',
    alignItems: 'center',
    overflow: 'hidden',
  },
  allDoneGrad: { ...StyleSheet.absoluteFillObject },
  allDoneEmoji: { fontSize: 40, marginBottom: 8 },
  allDoneTitle: { color: '#fff', fontSize: 20, fontWeight: '800', marginBottom: 6 },
  allDoneSub: { color: COLORS.text2, fontSize: 13, marginBottom: 20 },
  doneBtn: { borderRadius: RADIUS.full, overflow: 'hidden' },
  doneBtnGrad: { paddingHorizontal: 32, paddingVertical: 14 },
  doneBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
