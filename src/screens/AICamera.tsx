import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated,
  Dimensions, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { COLORS, RADIUS } from '../utils/theme';
import { FadeInView } from '../components/UI';
import { apiProcessCameraFrame } from '../utils/api';

const { width, height } = Dimensions.get('window');

interface AICameraProps {
  onClose: () => void;
  classId: string;
  facultyId: string;
}

interface MarkedStudent {
  name: string;
  rollNumber: string;
  confidence: number;
  student_id: string;
}

export default function AICamera({ onClose, classId, facultyId }: AICameraProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [isProcessing, setIsProcessing] = useState(false);
  const [detected, setDetected] = useState(false);
  const [markedStudents, setMarkedStudents] = useState<MarkedStudent[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastDetected, setLastDetected] = useState<MarkedStudent | null>(null);
  const [sessionActive, setSessionActive] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [debugMsg, setDebugMsg] = useState('');

  const cameraRef = useRef<CameraView>(null);
  const markedRef = useRef<MarkedStudent[]>([]);

  const scanLine = useRef(new Animated.Value(0)).current;
  const successScale = useRef(new Animated.Value(0)).current;
  const successOpacity = useRef(new Animated.Value(0)).current;
  const counterScale = useRef(new Animated.Value(1)).current;

  // Scan line animation
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scanLine, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(scanLine, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  // Auto-capture every 3 seconds
  useEffect(() => {
    if (!sessionActive || !permission?.granted) return;
    const interval = setInterval(() => {
      if (!isProcessing) captureAndRecognize();
    }, 3000);
    return () => clearInterval(interval);
  }, [sessionActive, isProcessing, permission]);

  const captureAndRecognize = async () => {
    if (!cameraRef.current || isProcessing) return;
    setIsProcessing(true);
    setErrorMsg('');
    setDebugMsg('Capturing...');

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: true,
        skipProcessing: false,
      });

      if (!photo?.base64) {
        setDebugMsg('No photo captured');
        setIsProcessing(false);
        return;
      }

      setDebugMsg('Sending to AI...');
      const result = await apiProcessCameraFrame(photo.base64, classId, facultyId);

      if (result.error) {
        setErrorMsg(result.error);
        setDebugMsg('API error: ' + result.error);
        setIsProcessing(false);
        return;
      }

      const data = result.data;
      setDebugMsg(
        `recognized=${data?.recognized} conf=${data?.confidence ?? ''} reason=${data?.reason ?? ''}`
      );

      // Backend returns flat: { recognized, name, roll_number, student_id, confidence }
      if (data?.recognized === true) {
        const studentId = data.student_id ?? data.student?.student_id ?? '';
        const studentName = data.name ?? data.student?.name ?? data.student?.student_name ?? 'Unknown';
        const rollNumber = data.roll_number ?? data.student?.roll_number ?? studentId;
        const confidence = Math.round(
          typeof data.confidence === 'number'
            ? data.confidence > 1 ? data.confidence : data.confidence * 100
            : 90
        );

        const student: MarkedStudent = { name: studentName, rollNumber, confidence, student_id: studentId };

        const alreadyMarked = markedRef.current.some(s => s.student_id === studentId);
        if (!alreadyMarked) {
          markedRef.current = [...markedRef.current, student];
          setMarkedStudents([...markedRef.current]);
          setDetected(true);
          setLastDetected(student);
          setShowSuccess(true);

          Animated.sequence([
            Animated.spring(counterScale, { toValue: 1.3, useNativeDriver: true }),
            Animated.spring(counterScale, { toValue: 1, useNativeDriver: true }),
          ]).start();

          Animated.parallel([
            Animated.spring(successScale, { toValue: 1, tension: 60, useNativeDriver: true }),
            Animated.timing(successOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
          ]).start();

          setTimeout(() => {
            Animated.parallel([
              Animated.timing(successScale, { toValue: 0, duration: 300, useNativeDriver: true }),
              Animated.timing(successOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
            ]).start(() => {
              setShowSuccess(false);
              setDetected(false);
            });
          }, 2500);
        } else {
          setDebugMsg(`Already marked: ${studentName}`);
        }
      }
    } catch (e: any) {
      setErrorMsg('Error: ' + e?.message);
      setDebugMsg('Exception: ' + e?.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const scanY = scanLine.interpolate({
    inputRange: [0, 1],
    outputRange: [-height * 0.18, height * 0.18],
  });

  if (!permission) {
    return (
      <View style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
        <LinearGradient colors={['#0a0a14', '#0d0d20']} style={StyleSheet.absoluteFill} />
        <Text style={{ color: '#fff', fontSize: 16 }}>Checking camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.container, { alignItems: 'center', justifyContent: 'center', padding: 32 }]}>
        <LinearGradient colors={['#0a0a14', '#0d0d20']} style={StyleSheet.absoluteFill} />
        <Ionicons name="camera-outline" size={64} color={COLORS.red} />
        <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700', marginTop: 16, textAlign: 'center' }}>
          Camera Permission Required
        </Text>
        <Text style={{ color: COLORS.text2, fontSize: 14, marginTop: 8, textAlign: 'center' }}>
          The app needs camera access to scan student faces for attendance.
        </Text>
        <TouchableOpacity
          onPress={requestPermission}
          style={{ marginTop: 24, backgroundColor: COLORS.purple, paddingHorizontal: 32, paddingVertical: 14, borderRadius: RADIUS.full }}
        >
          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Grant Permission</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onClose} style={{ marginTop: 16 }}>
          <Text style={{ color: COLORS.text2, fontSize: 14 }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* ✅ BACK camera — matches training photos orientation */}
      <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" />

      <View style={styles.overlayTop} />
      <View style={styles.overlayBottom} />
      <View style={styles.overlayLeft} />
      <View style={styles.overlayRight} />
      <View style={styles.gridH1} />
      <View style={styles.gridH2} />
      <View style={styles.gridV1} />
      <View style={styles.gridV2} />

      <SafeAreaView style={styles.topBar}>
        <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
          <LinearGradient colors={['rgba(239,68,68,0.3)', 'rgba(239,68,68,0.15)']} style={styles.closeBtnGrad}>
            <Ionicons name="close" size={20} color={COLORS.red} />
          </LinearGradient>
        </TouchableOpacity>
        <View style={styles.topInfo}>
          <View style={[styles.statusDot, {
            backgroundColor: isProcessing ? COLORS.gold : detected ? COLORS.green : COLORS.purple,
          }]} />
          <Text style={styles.statusText}>
            {isProcessing ? 'PROCESSING...' : detected ? '✓ DETECTED' : 'SCANNING...'}
          </Text>
        </View>
        <Animated.View style={[styles.counterBadge, { transform: [{ scale: counterScale }] }]}>
          <Text style={styles.counterText}>{markedStudents.length}</Text>
          <Text style={styles.counterLabel}>Marked</Text>
        </Animated.View>
      </SafeAreaView>

      <View style={styles.instructions}>
        <View style={styles.instructionPill}>
          <Ionicons name="information-circle-outline" size={14} color={COLORS.text2} />
          <Text style={styles.instructionText}>
            {classId ? `Class: ${String(classId).slice(0, 18)}` : 'Position face in frame'}
          </Text>
        </View>
      </View>

      {/* Debug overlay — shows exactly what backend returns */}
      {!!debugMsg && (
        <View style={styles.debugPill}>
          <Text style={styles.debugText} numberOfLines={2}>{debugMsg}</Text>
        </View>
      )}

      {!!errorMsg && (
        <View style={styles.errorPill}>
          <Ionicons name="warning-outline" size={14} color={COLORS.orange} />
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      )}

      <View style={styles.frameContainer}>
        <View style={[styles.detectionFrame, { borderColor: detected ? COLORS.green : COLORS.purple }]}>
          {(['topLeft', 'topRight', 'bottomLeft', 'bottomRight'] as const).map((pos) => (
            <View
              key={pos}
              style={[
                styles.corner,
                pos.includes('top') ? { top: -2 } : { bottom: -2 },
                pos.includes('Right') ? { right: -2 } : { left: -2 },
              ]}
            >
              <LinearGradient
                colors={detected ? [COLORS.green, COLORS.green] : [COLORS.purple, COLORS.blue]}
                style={{ width: 20, height: 3, borderRadius: 2 }}
              />
              <LinearGradient
                colors={detected ? [COLORS.green, COLORS.green] : [COLORS.purple, COLORS.blue]}
                style={{ width: 3, height: 20, borderRadius: 2, marginTop: -3, marginLeft: pos.includes('Right') ? 17 : 0 }}
              />
            </View>
          ))}

          {!detected && (
            <Animated.View style={[styles.scanLine, { transform: [{ translateY: scanY }] }]}>
              <LinearGradient
                colors={['transparent', COLORS.purple + 'aa', COLORS.blue + 'aa', 'transparent']}
                start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }}
                style={{ flex: 1, height: 2 }}
              />
            </Animated.View>
          )}

          {detected && (
            <View style={styles.detectedOverlay}>
              <LinearGradient colors={['rgba(34,197,94,0.08)', 'rgba(34,197,94,0.05)']} style={StyleSheet.absoluteFill} />
              <View style={styles.faceOutline} />
            </View>
          )}
        </View>

        <View style={styles.aiIndicator}>
          <LinearGradient colors={['rgba(0,0,0,0.8)', 'rgba(0,0,0,0.6)']} style={styles.aiIndicatorBg}>
            <View style={[styles.aiDot, { backgroundColor: isProcessing ? COLORS.gold : detected ? COLORS.green : COLORS.purple }]} />
            <Text style={styles.aiText}>
              {isProcessing ? 'AI PROCESSING' : detected ? 'AI DETECTED' : 'AI SCANNING'}
            </Text>
          </LinearGradient>
        </View>
      </View>

      {showSuccess && lastDetected && (
        <Animated.View style={[styles.recognitionCard, { opacity: successOpacity, transform: [{ scale: successScale }] }]}>
          <LinearGradient colors={['rgba(34,197,94,0.15)', 'rgba(34,197,94,0.05)']} style={styles.recognitionGrad} />
          <View style={styles.recognitionHeader}>
            <View style={styles.recognitionIcon}>
              <Ionicons name="checkmark-circle" size={28} color={COLORS.green} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.recogName}>{lastDetected.name}</Text>
              <Text style={styles.recogRoll}>{lastDetected.rollNumber}</Text>
            </View>
            <View style={styles.attendancePill}>
              <Ionicons name="checkmark" size={12} color="#fff" />
              <Text style={styles.attendancePillText}>Marked ✅</Text>
            </View>
          </View>
          <View style={styles.confidenceRow}>
            <Text style={styles.confidenceLabel}>AI Confidence</Text>
            <Text style={styles.confidenceValue}>{lastDetected.confidence}%</Text>
          </View>
          <View style={styles.confidenceTrack}>
            <View style={[styles.confidenceFill, { width: `${lastDetected.confidence}%` }]}>
              <LinearGradient colors={[COLORS.green, COLORS.blue]} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} />
            </View>
          </View>
        </Animated.View>
      )}

      {markedStudents.length > 0 && !showSuccess && (
        <FadeInView style={styles.markedList}>
          <Text style={styles.markedTitle}>✅ Attendance Marked ({markedStudents.length})</Text>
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

      <SafeAreaView style={styles.bottomBar}>
        <TouchableOpacity onPress={() => { setSessionActive(false); onClose(); }} style={styles.doneBtn}>
          <LinearGradient
            colors={markedStudents.length > 0 ? [COLORS.green, '#16A34A'] : ['rgba(255,255,255,0.15)', 'rgba(255,255,255,0.08)']}
            style={styles.doneBtnGrad}
          >
            <Ionicons name="checkmark-done-outline" size={18} color="#fff" />
            <Text style={styles.doneBtnText}>
              {markedStudents.length > 0 ? `Done (${markedStudents.length} marked)` : 'Close'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  overlayTop: { position: 'absolute', top: 0, left: 0, right: 0, height: '20%', backgroundColor: 'rgba(0,0,0,0.55)' },
  overlayBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '25%', backgroundColor: 'rgba(0,0,0,0.55)' },
  overlayLeft: { position: 'absolute', top: '20%', bottom: '25%', left: 0, width: '14%', backgroundColor: 'rgba(0,0,0,0.55)' },
  overlayRight: { position: 'absolute', top: '20%', bottom: '25%', right: 0, width: '14%', backgroundColor: 'rgba(0,0,0,0.55)' },
  gridH1: { position: 'absolute', top: '33%', left: 0, right: 0, height: 1, backgroundColor: 'rgba(255,255,255,0.03)' },
  gridH2: { position: 'absolute', top: '66%', left: 0, right: 0, height: 1, backgroundColor: 'rgba(255,255,255,0.03)' },
  gridV1: { position: 'absolute', left: '33%', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(255,255,255,0.03)' },
  gridV2: { position: 'absolute', left: '66%', top: 0, bottom: 0, width: 1, backgroundColor: 'rgba(255,255,255,0.03)' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8 },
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
  debugPill: { alignSelf: 'center', marginTop: 4, backgroundColor: 'rgba(0,0,200,0.5)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: RADIUS.full, maxWidth: width - 40 },
  debugText: { color: '#fff', fontSize: 10, textAlign: 'center' },
  errorPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,100,0,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.orange + '44', alignSelf: 'center', marginTop: 4 },
  errorText: { color: COLORS.orange, fontSize: 11 },
  frameContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  detectionFrame: { width: width * 0.72, height: width * 0.72, borderWidth: 2, borderRadius: RADIUS.xl, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  corner: { position: 'absolute' },
  scanLine: { position: 'absolute', left: 0, right: 0, height: 2, alignItems: 'stretch' },
  detectedOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  faceOutline: { width: width * 0.35, height: width * 0.42, borderRadius: width * 0.18, borderWidth: 2, borderColor: COLORS.green + '88' },
  aiIndicator: { position: 'absolute', bottom: -18 },
  aiIndicatorBg: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 6, borderRadius: RADIUS.full, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  aiDot: { width: 6, height: 6, borderRadius: 3 },
  aiText: { color: '#fff', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  recognitionCard: { position: 'absolute', bottom: 180, left: 20, right: 20, borderRadius: RADIUS.xxl, padding: 18, backgroundColor: 'rgba(15,15,25,0.9)', borderWidth: 1, borderColor: COLORS.green + '44', overflow: 'hidden' },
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
  markedList: { position: 'absolute', bottom: 110, left: 20, right: 20, backgroundColor: 'rgba(0,0,0,0.8)', borderRadius: RADIUS.xl, padding: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  markedTitle: { color: COLORS.green, fontSize: 12, fontWeight: '600' },
  markedChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(34,197,94,0.15)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.full, marginRight: 8, borderWidth: 1, borderColor: COLORS.green + '44' },
  markedChipText: { color: COLORS.green, fontSize: 12, fontWeight: '600' },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingBottom: 8 },
  doneBtn: { borderRadius: RADIUS.full, overflow: 'hidden' },
  doneBtnGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16 },
  doneBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
