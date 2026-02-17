import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, ActivityIndicator,
  TouchableOpacity, Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { ArrowLeft, RefreshCw } from 'lucide-react-native';
import ReportModal from '../components/ReportModal';
import ResultCardGroup from '../components/ResultCardGroup';

export default function ResultsScreen({ route, navigation }) {
  const { selectedImages } = route.params;
  const [sessionId] = useState(() => `${Date.now()}_${Math.random().toString(36).slice(2,8)}`);

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [reportImages, setReportImages] = useState([]);

  useEffect(() => {
    const verifyImages = async () => {
      try {
        const resultArr = await Promise.all(
          selectedImages.map(async (img) => {
            const formData = new FormData();
            formData.append('image', {
              uri: img.uri,
              name: 'shoe.jpg',
              type: 'image/jpeg',
            });
// 192.168.8.152
// 10.7.2.193

            const start = Date.now();
            try {
              const res = await axios.post('http://10.7.2.193:5000/predict', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
              });
              const end = Date.now();
              return {
                uri: img.uri,
                predicted_class: res.data.predicted_class,
                probabilities: res.data.probabilities,
                timestamp: new Date().toISOString(),
                inference_time: end - start,
                sessionId,
              };
            } catch {
              return {
                uri: img.uri,
                predicted_class: 'error',
                probabilities: {},
                timestamp: new Date().toISOString(),
                inference_time: null,
                sessionId,
              };
            }
          })
        );

        setResults(resultArr);

        const username = await AsyncStorage.getItem('genuineFitUsername');
        const key = `genuineFitHistory_${username}`;
        const existing = await AsyncStorage.getItem(key);
        const parsedExisting = existing ? JSON.parse(existing) : [];
        await AsyncStorage.setItem(key, JSON.stringify([...resultArr, ...parsedExisting]));
      } catch (e) {
        console.error('Verification failed:', e);
      } finally {
        setLoading(false);
      }
    };

    verifyImages();
  }, [selectedImages]);

  const handleReportPress = (results) => {
    const fakeResults = results.filter(r => r.predicted_class === 'fake_nike');
    if (fakeResults.length) {
     setReportImages(results); // ✅ Use all images
      setShowModal(true);
    }
  };

  const handleReportSubmit = async (reportData) => {
    try {
      const username = await AsyncStorage.getItem('genuineFitUsername');
      const key = `genuineFitReports_${username}`;
      const existing = await AsyncStorage.getItem(key);
      const parsed = existing ? JSON.parse(existing) : [];
      const newReport = { ...reportData, username, timestamp: new Date().toISOString(), images: reportImages };

      await AsyncStorage.setItem(key, JSON.stringify([newReport, ...parsed]));

      
      setShowModal(false);
      setReportImages([]);
    } catch (err) {
      console.error('Report error:', err);
      Alert.alert('Submission Failed', 'Unable to submit report. Please try again.');
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Analysis Results</Text>
        <View style={styles.headerSpacer} />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <View style={styles.loadingCard}>
            <View style={styles.loadingIcon}>
              <ActivityIndicator size="large" color="#DC2626" />
            </View>
            <Text style={styles.loadingTitle}>Analyzing Your Shoes</Text>
            <Text style={styles.loadingSubtitle}>
              Our AI is examining {selectedImages.length} image{selectedImages.length > 1 ? 's' : ''} for authenticity markers
            </Text>
          </View>
        </View>
      ) : (
        <>
          <View style={styles.detailsSection}>
            <Text style={styles.sectionTitle}>Detailed Analysis</Text>
            <ResultCardGroup results={results} onReport={handleReportPress} />
          </View>

          <View style={styles.actionContainer}>
            <TouchableOpacity style={styles.analyzeButton} onPress={() => navigation.navigate('Main')}>
              <RefreshCw size={20} color="#fff" />
              <Text style={styles.analyzeButtonText}>Analyze Another Pair</Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      <ReportModal
        visible={showModal}
        onClose={() => { setShowModal(false); setReportImages([]); }}
        onSubmit={handleReportSubmit}
        images={reportImages}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20,
    backgroundColor: '#1E293B', borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
  },
  backButton: {
    backgroundColor: '#334155', padding: 10, borderRadius: 12,
  },
  headerTitle: {
    flex: 1, color: '#fff', fontSize: 20, fontWeight: 'bold', textAlign: 'center',
  },
  headerSpacer: { width: 44 },
  loadingContainer: { justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20, paddingTop: 60, minHeight: 400 },
  loadingCard: {
    backgroundColor: '#1E293B', borderRadius: 20, padding: 32, alignItems: 'center', width: '100%', maxWidth: 320,
    borderWidth: 1, borderColor: '#334155', shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15, shadowRadius: 16, elevation: 8,
  },
  loadingIcon: { backgroundColor: '#DC262620', padding: 20, borderRadius: 50, marginBottom: 24 },
  loadingTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  loadingSubtitle: { color: '#94A3B8', fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 24, paddingHorizontal: 16 },
  detailsSection: { marginTop: 24, paddingHorizontal: 20 },
  sectionTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  actionContainer: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 },
  analyzeButton: {
    backgroundColor: '#DC2626', flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, paddingHorizontal: 24, borderRadius: 16, gap: 10,
    shadowColor: '#DC2626', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  analyzeButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
