// components/ImageUploadSection.js
import React from 'react';
import { View, Image, TouchableOpacity, Text, ScrollView, StyleSheet } from 'react-native';

export default function ImageUploadSection({ images, onDeselect }) {
  if (!images?.length) return null;

  return (
    <View style={styles.section}>
      <Text style={styles.heading}>Selected Images ({images.length})</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {images.map((img, index) => (
          <View key={img.uri || index} style={styles.imageWrapper}>
            <TouchableOpacity onPress={() => onDeselect(img.uri)}>
              <Image source={{ uri: img.uri }} style={styles.image} />
              <Text style={styles.deselect}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 20 },
  heading: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  imageWrapper: { marginRight: 10, position: 'relative' },
  image: { width: 90, height: 90, borderRadius: 10 },
  deselect: {
    position: 'absolute', top: 4, right: 6, color: '#DC2626', backgroundColor: '#FFF',
    paddingHorizontal: 6, paddingVertical: 2, fontSize: 12, borderRadius: 10,
    overflow: 'hidden', fontWeight: 'bold'
  }
});
