import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import ResultCard from './ResultCard';

export default function ResultCardGroup({ results, onReport }) {
  const hasFake = results.some(r => r.predicted_class === 'fake_nike');
  const hasNotNike = results.some(r => r.predicted_class === 'not_nike');
  const allReal = results.every(r => r.predicted_class === 'real_nike');

  const summary = {
    real: results.filter(r => r.predicted_class === 'real_nike').length,
    fake: results.filter(r => r.predicted_class === 'fake_nike').length,
    other: results.filter(r => r.predicted_class === 'not_nike').length,
    total: results.length
  };

  const getBanner = () => {
    if (hasNotNike) {
      return {
        title: 'WRONG UPLOADS',
        subtitle: 'You uploaded one or more non-Nike images. Please try again with Nike shoes only.',
        style: styles.unknown,
        icon: '⚠️'
      };
    } else if (hasFake) {
      return {
        title: 'FAKE DETECTED',
        subtitle: 'Warning! Our analysis suggests these shoes may be counterfeit. Consider reporting the seller.',
        style: styles.fake,
        icon: '❌'
      };
    } else if (allReal) {
      return {
        title: 'AUTHENTIC NIKE',
        subtitle: 'Great news! Our AI model indicates these are authentic Nike shoes.',
        style: styles.real,
        icon: '✅'
      };
    }
    return { title: '', subtitle: '', style: {}, icon: '❓' };
  };

  const banner = getBanner();

  return (
    <View>
      {/* Banner */}
      <View style={[styles.bannerBox, banner.style]}>
        <View style={styles.bannerContent}>
          <Text style={[styles.bannerMainIcon, { fontSize: 32 }]}>{banner.icon}</Text>
          <View style={styles.bannerTextContainer}>
            <Text style={[styles.bannerTitle, banner.style.textColor]}>{banner.title}</Text>
            <Text style={[styles.bannerSubtitle, banner.style.textColor]}>{banner.subtitle}</Text>
          </View>
        </View>

        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, banner.style.progressColor]} />
          </View>
          <Text style={[styles.progressText, banner.style.textColor]}>
            {summary.total} image{summary.total > 1 ? 's' : ''} analyzed
          </Text>
        </View>
      </View>

      {/* Summary */}
      <View style={styles.summaryContainer}>
        <Text style={styles.summaryTitle}>Analysis Summary</Text>
        <View style={styles.summaryGrid}>
          {['Images', 'Real', 'Fake', 'Other'].map((label, i) => (
            <View key={label} style={styles.summaryItem}>
              <Text style={styles.summaryNumber}>
                {i === 0 ? summary.total : i === 1 ? summary.real : i === 2 ? summary.fake : summary.other}
              </Text>
              <Text style={styles.summaryLabel}>{label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Results */}
      <View style={styles.resultsContainer}>
        {results.map((res, i) => (
          <ResultCard key={res.uri || i} result={{ ...res, index: i }} />
        ))}
      </View>

      {/* Report Button - Only show when result includes fake_nike */}
      {hasFake && !hasNotNike && !allReal && (
        <TouchableOpacity style={styles.reportBtn} onPress={() => onReport(results)} activeOpacity={0.8}>
          <View style={styles.reportBtnContent}>
            <Text style={styles.reportText}>Report Seller</Text>
          </View>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bannerBox: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
  },
  bannerContent: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 16,
  },
  bannerMainIcon: {
    marginRight: 16,
  },
  bannerTextContainer: { flex: 1 },
  bannerTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 6 },
  bannerSubtitle: { fontSize: 14, lineHeight: 20 },
  progressContainer: { marginTop: 8 },
  progressBar: {
    height: 4, backgroundColor: 'rgba(255, 255, 255, 0.2)', borderRadius: 2, overflow: 'hidden', marginBottom: 8,
  },
  progressFill: {
    height: 4, width: '100%', borderRadius: 2,
  },
  progressText: { fontSize: 12, textAlign: 'center', opacity: 0.8, fontWeight: '500' },
  summaryContainer: {
    backgroundColor: '#1E293B', borderRadius: 16, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: '#334155'
  },
  summaryTitle: { color: '#F8FAFC', fontSize: 16, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  summaryGrid: { flexDirection: 'row', justifyContent: 'space-around' },
  summaryItem: { alignItems: 'center', flex: 1 },
  summaryNumber: { color: '#F8FAFC', fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  summaryLabel: { color: '#94A3B8', fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  resultsContainer: { marginBottom: 20 },
  reportBtn: {
    backgroundColor: '#DC2626', marginTop: 8, marginHorizontal: 4, borderRadius: 16,
    shadowColor: '#DC2626', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8,
  },
  reportBtnContent: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, paddingHorizontal: 24, gap: 10,
  },
  reportText: { color: '#fff', fontSize: 16, fontWeight: 'bold', letterSpacing: 0.5 },
  real: {
    backgroundColor: '#D1FAE5', borderColor: '#10B981', textColor: { color: '#065F46' }, progressColor: { backgroundColor: '#10B981' },
  },
  fake: {
    backgroundColor: '#FECACA', borderColor: '#EF4444', textColor: { color: '#991B1B' }, progressColor: { backgroundColor: '#EF4444' },
  },
  unknown: {
    backgroundColor: '#FEF3C7', borderColor: '#F59E0B', textColor: { color: '#92400E' }, progressColor: { backgroundColor: '#F59E0B' },
  },
});
