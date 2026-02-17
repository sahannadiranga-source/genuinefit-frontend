import React, { useState, useEffect } from 'react';
import {
  Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Image, Alert, Animated, Dimensions, KeyboardAvoidingView, Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AlertTriangle, X, Send, Store, ExternalLink, FileText, Camera } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

export default function ReportModal({ visible, onClose, onSubmit, images }) {
  const [seller, setSeller] = useState('');
  const [source, setSource] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [slideAnim] = useState(new Animated.Value(height));
  const [fadeAnim] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(0.95));

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: height,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.95,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const handleSubmit = async () => {
    if (!seller.trim() || !source.trim()) {
      Alert.alert(
        'Missing Information',
        'Please provide both seller name and source information to help the community.',
        [{ text: 'OK', style: 'default' }]
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const username = await AsyncStorage.getItem('genuineFitUsername');

      const newReport = {
        seller: seller.trim(),
        source: source.trim(),
        notes: notes.trim(),
        images,
        timestamp: new Date().toISOString(),
        username
      };

      // Save to user's personal report history
      const userKey = `genuineFitReports_${username}`;
      const existingUserReports = await AsyncStorage.getItem(userKey);
      const updatedUserReports = existingUserReports ? JSON.parse(existingUserReports) : [];
      updatedUserReports.unshift(newReport);
      await AsyncStorage.setItem(userKey, JSON.stringify(updatedUserReports));

      // Save to shared community report list
      const communityKey = 'genuineFitCommunityReports';
      const existingCommunity = await AsyncStorage.getItem(communityKey);
      const updatedCommunity = existingCommunity ? JSON.parse(existingCommunity) : [];
      updatedCommunity.unshift(newReport);
      await AsyncStorage.setItem(communityKey, JSON.stringify(updatedCommunity));

      onSubmit?.();
      
      // Reset form
      setSeller('');
      setSource('');
      setNotes('');
      
      // Show success feedback
      Alert.alert(
        'Report Submitted',
        'Thank you for helping keep our community safe! Your report has been added to the database.',
        [{ text: 'OK', style: 'default' }]
      );
      
      onClose();
    } catch (error) {
      Alert.alert(
        'Error',
        'There was an issue submitting your report. Please try again.',
        [{ text: 'OK', style: 'default' }]
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (seller || source || notes) {
      Alert.alert(
        'Discard Report?',
        'You have unsaved changes. Are you sure you want to close?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: onClose }
        ]
      );
    } else {
      onClose();
    }
  };

  return (
    <Modal visible={visible} animationType="none" transparent>
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <Animated.View
            style={[
              styles.modalBox,
              {
                transform: [
                  { translateY: slideAnim },
                  { scale: scaleAnim },
                ],
              },
            ]}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerContent}>
                <View style={styles.iconContainer}>
                  <AlertTriangle size={24} color="#DC2626" />
                </View>
                <View style={styles.headerText}>
                  <Text style={styles.title}>Report Fake Seller</Text>
                  <Text style={styles.subtitle}>
                    Help protect the community by sharing details about fake Nike products
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={handleClose}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <X size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
              {/* Seller Input */}
              <View style={styles.inputContainer}>
                <View style={styles.inputHeader}>
                  <Store size={16} color="#64748B" />
                  <Text style={styles.inputLabel}>Seller Name *</Text>
                </View>
                <TextInput
                  placeholder="e.g., John's Sneaker Shop, eBay user123, Instagram @fakeshoes"
                  placeholderTextColor="#94A3B8"
                  value={seller}
                  onChangeText={setSeller}
                  style={[styles.input, seller && styles.inputFilled]}
                  autoCapitalize="words"
                />
              </View>

              {/* Source Input */}
              <View style={styles.inputContainer}>
                <View style={styles.inputHeader}>
                  <ExternalLink size={16} color="#64748B" />
                  <Text style={styles.inputLabel}>Source/Platform *</Text>
                </View>
                <TextInput
                  placeholder="e.g., eBay, Facebook Marketplace, Instagram, Local store"
                  placeholderTextColor="#94A3B8"
                  value={source}
                  onChangeText={setSource}
                  style={[styles.input, source && styles.inputFilled]}
                  autoCapitalize="words"
                />
              </View>

              {/* Notes Input */}
              <View style={styles.inputContainer}>
                <View style={styles.inputHeader}>
                  <FileText size={16} color="#64748B" />
                  <Text style={styles.inputLabel}>Additional Notes</Text>
                  <Text style={styles.optionalText}>(Optional)</Text>
                </View>
                <TextInput
                  placeholder="Any other details that might help the community (price, location, suspicious behavior, etc.)"
                  placeholderTextColor="#94A3B8"
                  value={notes}
                  onChangeText={setNotes}
                  style={[styles.input, styles.multiline, notes && styles.inputFilled]}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>

              {/* Images Preview */}
              {images && images.length > 0 && (
                <View style={styles.imageSection}>
                  <View style={styles.inputHeader}>
                    <Camera size={16} color="#64748B" />
                    <Text style={styles.inputLabel}>Evidence Photos</Text>
                    <View style={styles.imageBadge}>
                      <Text style={styles.imageBadgeText}>{images.length}</Text>
                    </View>
                  </View>
                  <ScrollView horizontal style={styles.imageRow} showsHorizontalScrollIndicator={false}>
                    {images.map((img, i) => (
                      <View key={img.uri || i} style={styles.imageWrapper}>
                        <Image source={{ uri: img.uri }} style={styles.thumb} />
                        <View style={styles.imageOverlay}>
                          <Text style={styles.imageNumber}>{i + 1}</Text>
                        </View>
                      </View>
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* Info Box */}
              <View style={styles.infoBox}>
                <AlertTriangle size={16} color="#F59E0B" />
                <Text style={styles.infoText}>
                  Your report will be shared with the community to help others avoid fake products. All information is anonymous except your username.
                </Text>
              </View>
            </ScrollView>

            {/* Action Buttons */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={handleClose}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
                onPress={handleSubmit}
                disabled={isSubmitting}
                activeOpacity={0.7}
              >
                <Send size={16} color="#fff" />
                <Text style={styles.submitText}>
                  {isSubmitting ? 'Submitting...' : 'Submit Report'}
                </Text>
              </TouchableOpacity>
              
            </View>
          </Animated.View>
        </KeyboardAvoidingView>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  keyboardView: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBox: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: height * 0.9,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerContent: {
    flexDirection: 'row',
    flex: 1,
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FEF2F2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginLeft: 8,
  },
  optionalText: {
    fontSize: 12,
    color: '#94A3B8',
    marginLeft: 4,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#0F172A',
    fontWeight: '400',
  },
  inputFilled: {
    backgroundColor: '#fff',
    borderColor: '#10B981',
  },
  multiline: {
    height: 100,
    textAlignVertical: 'top',
  },
  imageSection: {
    marginBottom: 20,
  },
  imageBadge: {
    backgroundColor: '#10B981',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 8,
  },
  imageBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  imageRow: {
    flexDirection: 'row',
  },
  imageWrapper: {
    position: 'relative',
    marginRight: 12,
  },
  thumb: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  imageOverlay: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageNumber: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  infoText: {
    fontSize: 14,
    color: '#92400E',
    lineHeight: 20,
    marginLeft: 12,
    flex: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    gap: 12,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: '#64748B',
    fontSize: 16,
    fontWeight: '600',
  },
  submitBtn: {
    flex: 2,
    backgroundColor: '#DC2626',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    shadowColor: '#DC2626',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  submitBtnDisabled: {
    backgroundColor: '#94A3B8',
    shadowOpacity: 0,
    elevation: 0,
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});