import React, { useEffect, useState } from 'react'; 
import {
  View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet, Image, Dimensions
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Upload, Camera, Image as ImageIcon, Shield, CheckCircle,AlertTriangle  } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import ImageUploadSection from '../components/ImageUploadSection';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const [username, setUsername] = useState('');
  const [selectedImages, setSelectedImages] = useState([]);
  const navigation = useNavigation();

  useEffect(() => {
    const loadUser = async () => {
      const user = await AsyncStorage.getItem('genuineFitUsername');
      setUsername(user || '');
    };
    loadUser();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      setSelectedImages([]);
    }, [])
  );

  const handlePickImage = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    const galleryPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted || !galleryPermission.granted) {
      Alert.alert('Permission Required', 'Please grant camera and media access.');
      return;
    }

    Alert.alert(
      "Upload Image",
      "Choose image source",
      [
        {
          text: "Camera",
          onPress: async () => {
            const result = await ImagePicker.launchCameraAsync({
             mediaTypes: ImagePicker.MediaTypeOptions.Images,

              quality: 1,
            });

            if (!result.canceled && result.assets?.length > 0) {
              const picked = result.assets[0];
              if (selectedImages.length >= 5) {
                Alert.alert('Limit Reached', 'You can only upload up to 5 images.');
                return;
              }
              setSelectedImages(prev => [...prev, picked]);
            }
          }
        },
       {
  text: "Gallery",
  onPress: async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 1,
    });

    if (!result.canceled && result.assets?.length > 0) {
      const pickedImages = result.assets;

      if (selectedImages.length + pickedImages.length > 5) {
        Alert.alert('Limit Reached', 'You can only upload up to 5 images.');
        return;
      }

      setSelectedImages(prev => [...prev, ...pickedImages]);
    }
  }
}
,
        { text: "Cancel", style: "cancel" }
      ]
    );
  };

  const handleDeselectImage = (uri) => {
    setSelectedImages((prev) => prev.filter((img) => img.uri !== uri));
  };

  const handleCheckAuthenticity = () => {
    if (selectedImages.length < 1) {
      Alert.alert('Minimum Required', 'Please upload at least 1 image.');
      return;
    }
    navigation.navigate('ResultsScreen', { selectedImages });
  };

  const handleViewReports = () => {
    navigation.navigate('ReportScreen');
  };

  const getProgressColor = () => {
    if (selectedImages.length === 0) return '#475569';
    if (selectedImages.length < 4) return '#F59E0B';
    return '#10B981';
  };

  const getProgressWidth = () => {
    return (selectedImages.length / 5) * 100;
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header Section */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.brandContainer}>
            <Text style={styles.brand}>GenuineFit</Text>
            <View style={styles.brandUnderline} />
          </View>
          <View style={styles.logoContainer}>
            <Image source={require('../assets/logo.png')} style={styles.logo} />
            <View style={styles.logoGlow} />
          </View>
        </View>
        
        <View style={styles.welcomeContainer}>
          <Text style={styles.welcome}>
            Welcome back, <Text style={styles.username}>{username}!</Text>
          </Text>
          <Text style={styles.subtitle}>
            Verify your Nike shoes with AI-powered authenticity detection
          </Text>
        </View>
      </View>

    

      {/* Upload Section */}
      <View style={styles.uploadCard}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Upload Shoe Images</Text>
          <Text style={styles.cardSubtitle}>
            Upload 4-5 high-quality images from different angles for best results
          </Text>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { 
                  width: `${getProgressWidth()}%`,
                  backgroundColor: getProgressColor()
                }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>
            {selectedImages.length}/5 images
          </Text>
        </View>

        {/* Upload Area */}
       <TouchableOpacity style={styles.uploadArea} onPress={handlePickImage}>
  <View style={styles.uploadContent}>
    <View style={styles.uploadIconContainer}>
      <Upload size={28} color="#fff" />
    </View>
    <Text style={styles.uploadTitle}>Tap to Upload Images</Text>
    <Text style={styles.uploadSubtext}>
      Choose from camera or gallery
    </Text>
  </View>
</TouchableOpacity>

        {/* Image Preview Section */}
        <ImageUploadSection
          images={selectedImages}
          onDeselect={handleDeselectImage}
        />

        {/* Status Message */}
        {selectedImages.length > 0 && (
          <View style={styles.statusContainer}>
            <CheckCircle size={16} color="#10B981" />
            <Text style={styles.statusText}>
              {selectedImages.length >= 4 
                ? 'Ready for analysis!' 
                : `${4 - selectedImages.length} more images recommended`
              }
            </Text>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.analyzeButton,
              selectedImages.length < 1 && styles.disabledButton
            ]}
            onPress={handleCheckAuthenticity}
            disabled={selectedImages.length < 1}
          >
            <Shield size={20} color="#fff" />
            <Text style={styles.analyzeText}>
              Analyze Authenticity
            </Text>
          </TouchableOpacity>

          {selectedImages.length < 1 && (
            <Text style={styles.warningText}>
              Upload at least 1 image to start analysis
            </Text>
          )}
        </View>
      </View>

      {/* Community Section */}
      <TouchableOpacity style={styles.communityCard} onPress={handleViewReports}>
        <View style={styles.communityContent}>
          <View style={styles.communityIcon}>
          <AlertTriangle size={24} color="#fff" />

          </View>
          <View style={styles.communityTextContainer}>
            <Text style={styles.communityTitle}>Community Reports</Text>
            <Text style={styles.communitySubtitle}>
              View latest authenticity reports from the community
            </Text>
          </View>
          <View style={styles.communityArrow}>
            <Text style={styles.arrowText}>→</Text>
          </View>
        </View>
      </TouchableOpacity>

      {/* Bottom Spacing */}
      <View style={styles.bottomSpacing} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 24,
    backgroundColor: '#1E293B',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  brandContainer: {
    position: 'relative',
  },
  brand: {
    color: '#DC2626',
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  brandUnderline: {
    position: 'absolute',
    bottom: -4,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#DC2626',
    borderRadius: 1,
  },
  logoContainer: {
    position: 'relative',
  },
  logo: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#DC2626',
  },
 
  welcomeContainer: {
    alignItems: 'center',
  },
  welcome: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  username: {
    color: '#DC2626',
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: width * 0.8,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  statNumber: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '500',
  },
  uploadCard: {
    marginHorizontal: 20,
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 20,
  },
  cardHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  cardSubtitle: {
    color: '#94A3B8',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  progressContainer: {
    marginBottom: 24,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#334155',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    transition: 'width 0.3s ease',
  },
  progressText: {
    color: '#94A3B8',
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '500',
  },
  uploadArea: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#475569',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    backgroundColor: '#0F172A',
    marginBottom: 20,
  },
  uploadContent: {
    alignItems: 'center',
  },
  uploadIconContainer: {
    backgroundColor: '#DC2626',
    padding: 16,
    borderRadius: 50,
    marginBottom: 16,
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  uploadTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  uploadSubtext: {
    color: '#94A3B8',
    fontSize: 13,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    padding: 12,
    backgroundColor: '#0F172A',
    borderRadius: 12,
  },
  statusText: {
    color: '#10B981',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  buttonContainer: {
    gap: 12,
  },
  analyzeButton: {
    backgroundColor: '#DC2626',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  disabledButton: {
    backgroundColor: '#475569',
    shadowOpacity: 0,
    elevation: 0,
  },
  analyzeText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  warningText: {
    color: '#F59E0B',
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '500',
  },
  communityCard: {
    marginHorizontal: 20,
    backgroundColor: '#1E293B',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#334155',
    overflow: 'hidden',
  },
  communityContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  communityIcon: {
    backgroundColor: '#DC2626',
    padding: 12,
    borderRadius: 12,
    marginRight: 16,
  },
  communityTextContainer: {
    flex: 1,
  },
  communityTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  communitySubtitle: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 18,
  },
  communityArrow: {
    backgroundColor: '#334155',
    padding: 8,
    borderRadius: 8,
  },
  arrowText: {
    color: '#94A3B8',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bottomSpacing: {
    height: 100,
  },
});