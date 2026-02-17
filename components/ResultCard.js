import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';

export default function ResultCard({ result }) {
  const { uri, predicted_class, probabilities, timestamp, inference_time, index } = result;

  const confidence = Math.round(probabilities?.[predicted_class] * 100) || 0;
  const formattedTime = new Date(timestamp).toLocaleString();

  const getLabelDetails = () => {
    switch (predicted_class) {
      case 'real_nike':
        return { text: 'REAL NIKE', style: styles.real, textColor: styles.realText, emoji: '✅' };
      case 'fake_nike':
        return { text: 'FAKE NIKE', style: styles.fake, textColor: styles.fakeText, emoji: '❌' };
      case 'not_nike':
        return {
          text: 'NOT NIKE',
          style: styles.notNike,
          textColor: styles.notNikeText,
          emoji: '⚠️',
          note: '(e.g., Adidas, slippers, hands, backgrounds)',
        };
      default:
        return { text: 'UNKNOWN', style: styles.unknown, textColor: styles.unknownText, emoji: '❓' };
    }
  };

  const { text, style: labelStyle, textColor, emoji, note } = getLabelDetails();

  return (
    <View style={styles.card}>
      <View style={styles.imageWrapper}>
        <Image source={{ uri }} style={styles.image} />
        <View style={styles.indexBadge}>
          <Text style={styles.indexText}>{index + 1}</Text>
        </View>
      </View>

      <View style={styles.headerSection}>
        <View style={styles.infoRow}>
          <View style={[styles.label, labelStyle]}>
            <Text style={styles.labelEmoji}>{emoji}</Text>
            <Text style={[styles.labelText, textColor]}>{text}</Text>
          </View>
          <View style={styles.timestampContainer}>
            <Text style={styles.timestampLabel}>Analyzed</Text>
            <Text style={styles.timestamp}>{formattedTime}</Text>
          </View>
        </View>
        {note && <View style={styles.noteContainer}><Text style={styles.note}>{note}</Text></View>}
      </View>

      <View style={styles.breakdownSection}>
        <View style={styles.breakdownHeader}>
          <Text style={styles.breakdownTitle}>Prediction Breakdown</Text>
          {inference_time && (
            <View style={styles.inferenceContainer}>
              <Text style={styles.inferenceIcon}>⚡</Text>
              <Text style={styles.inference}>{inference_time}ms</Text>
            </View>
          )}
        </View>
        <View style={styles.breakdownContent}>
          {['real_nike', 'fake_nike', 'not_nike'].map((label) => {
            const prob = Math.round(probabilities?.[label] * 100) || 0;
            const isHighest = predicted_class === label;
            const barColor = label === 'real_nike' ? '#10B981' : label === 'fake_nike' ? '#EF4444' : '#F59E0B';
            return (
              <View key={label} style={[styles.breakdownRow, isHighest && styles.breakdownRowHighlight]}>
                <View style={styles.breakdownLabelContainer}>
                  <View style={[styles.breakdownDot, { backgroundColor: barColor }]} />
                  <Text style={[styles.breakdownLabel, isHighest && styles.breakdownLabelHighlight]}>
                    {label.replace('_', ' ').toUpperCase()}
                  </Text>
                </View>
                <View style={styles.breakdownBarWrapper}>
                  <View style={[styles.breakdownBar, { width: `${prob}%`, backgroundColor: barColor, opacity: isHighest ? 1 : 0.6 }]} />
                </View>
                <View style={styles.breakdownValueContainer}>
                  <Text style={[styles.breakdownValue, isHighest && styles.breakdownValueHighlight]}>{prob}%</Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1E293B', borderRadius: 16, padding: 16, marginBottom: 20,
    borderWidth: 1, borderColor: '#334155', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8
  },
  imageWrapper: {
    position: 'relative', borderRadius: 12, overflow: 'hidden', marginBottom: 16,
  },
  image: {
    width: '100%', height: 200, borderRadius: 12,
  },
  indexBadge: {
    position: 'absolute', top: 12, left: 12, backgroundColor: 'rgba(15, 23, 42, 0.9)', paddingHorizontal: 10,
    paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  indexText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  headerSection: { marginBottom: 16 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  label: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, flex: 1, marginRight: 12 },
  labelEmoji: { fontSize: 16, marginRight: 8 },
  labelText: { fontWeight: 'bold', fontSize: 14 },
  real: { backgroundColor: '#D1FAE5' },
  fake: { backgroundColor: '#FECACA' },
  notNike: { backgroundColor: '#FEF3C7' },
  unknown: { backgroundColor: '#E2E8F0' },
  realText: { color: '#065F46' },
  fakeText: { color: '#991B1B' },
  notNikeText: { color: '#92400E' },
  unknownText: { color: '#374151' },
  timestampContainer: { alignItems: 'flex-end' },
  timestampLabel: { fontSize: 10, color: '#64748B', marginBottom: 2 },
  timestamp: { fontSize: 11, color: '#94A3B8', fontWeight: '500' },
  noteContainer: { backgroundColor: '#334155', padding: 10, borderRadius: 8, borderLeftWidth: 3, borderLeftColor: '#F59E0B' },
  note: { fontSize: 11, color: '#CBD5E1', fontStyle: 'italic' },
  breakdownSection: { backgroundColor: '#0F172A', borderRadius: 12, padding: 16, marginBottom: 8 },
  breakdownHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  breakdownTitle: { color: '#F8FAFC', fontSize: 14, fontWeight: 'bold' },
  inferenceContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E293B', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  inferenceIcon: { fontSize: 10, marginRight: 4 },
  inference: { fontSize: 10, color: '#94A3B8', fontWeight: '500' },
  breakdownContent: { gap: 12 },
  breakdownRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, paddingHorizontal: 8, borderRadius: 8 },
  breakdownRowHighlight: { backgroundColor: '#1E293B' },
  breakdownLabelContainer: { flexDirection: 'row', alignItems: 'center', width: 100 },
  breakdownDot: { width: 6, height: 6, borderRadius: 3, marginRight: 8 },
  breakdownLabel: { fontSize: 11, color: '#94A3B8', fontWeight: '500' },
  breakdownLabelHighlight: { color: '#F8FAFC', fontWeight: 'bold' },
  breakdownBarWrapper: { flex: 1, height: 6, backgroundColor: '#334155', borderRadius: 3, marginHorizontal: 8, overflow: 'hidden' },
  breakdownBar: { height: 6, borderRadius: 3 },
  breakdownValueContainer: { width: 45, alignItems: 'flex-end' },
  breakdownValue: { fontSize: 11, color: '#94A3B8', fontWeight: '500' },
  breakdownValueHighlight: { color: '#F8FAFC', fontWeight: 'bold' },
});
