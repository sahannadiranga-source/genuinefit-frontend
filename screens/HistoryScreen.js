import React, { useEffect, useState } from 'react'; 
import {
  View, Text, StyleSheet, ScrollView, Image,
  TextInput, TouchableOpacity, Alert, Animated, Easing
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import ReportModal from '../components/ReportModal'; 

export default function HistoryScreen() {
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState('all');
  const [username, setUsername] = useState('');
  const [searchText, setSearchText] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [reportImages, setReportImages] = useState([]);
  const [bannerAnim] = useState(new Animated.Value(-100));
  const [fadeAnim] = useState(new Animated.Value(0));

  const getSessionStatus = (group) => {
    const hasFake = group.some(r => r.predicted_class === 'fake_nike');
    const allReal = group.every(r => r.predicted_class === 'real_nike');
    const hasNotNike = group.some(r => r.predicted_class === 'not_nike');
    
    if (hasNotNike) return 'NOT_NIKE';
    if (hasFake) return 'FAKE';
    if (allReal) return 'REAL';
    return 'UNKNOWN';
  };

  const getConfidence = (group) => {
    const scores = group.map(i => i.probabilities?.[i.predicted_class] || 0);
    return Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100);
  };

  // const groupBySession = (items) => {
  //   const sessions = [];
  //   let currentSession = [];
  //   let lastTimestamp = null;

  //   items.forEach(item => {
  //     const ts = new Date(item.timestamp).getTime();
  //     if (!lastTimestamp || ts - lastTimestamp <= 30000) { // 30 seconds threshold
  //       currentSession.push(item);
  //     } else {
  //       if (currentSession.length > 0) sessions.push(currentSession);
  //       currentSession = [item];
  //     }
  //     lastTimestamp = ts;
  //   });
  //   if (currentSession.length > 0) sessions.push(currentSession);
  //   return sessions;
  // };
const groupBySession = (items) => {
 // 1) group by sessionId
 const map = new Map();
 for (const it of items) {
   const key = it.sessionId || 'legacy';
   if (!map.has(key)) map.set(key, []);
   map.get(key).push(it);
 }
 // 2) sort each session by timestamp ASC for stable display
 const sessions = [...map.values()].map(group =>
   group.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
 );
 // 3) sort sessions by most recent activity DESC (newest card first)
 sessions.sort((a, b) =>
   new Date(b[b.length - 1].timestamp) - new Date(a[a.length - 1].timestamp)
 );
 return sessions;
};
  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        try {
          const name = await AsyncStorage.getItem('genuineFitUsername');
          if (!name) {
            setUsername('Guest');
            return;
          }
          
          const key = `genuineFitHistory_${name}`;
          const data = await AsyncStorage.getItem(key);
          setUsername(name);
          const parsed = data ? JSON.parse(data).reverse() : [];
          setHistory(parsed);

          // Animate banner and fade in content
          Animated.sequence([
            Animated.timing(bannerAnim, {
              toValue: 0,
              duration: 800,
              easing: Easing.bounce,
              useNativeDriver: true,
            }),
            Animated.timing(fadeAnim, {
              toValue: 1,
              duration: 600,
              useNativeDriver: true,
            }),
          ]).start();
        } catch (error) {
          console.error('Error loading history:', error);
        }
      };
      load();
    }, [])
  );

  const handleClearHistory = async () => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to delete your entire verification history? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete All', 
          style: 'destructive', 
          onPress: async () => {
            try {
              const key = `genuineFitHistory_${username}`;
              await AsyncStorage.removeItem(key);
              setHistory([]);
              Alert.alert('Success', 'History cleared successfully');
            } catch (error) {
              console.error('Error clearing history:', error);
              Alert.alert('Error', 'Failed to clear history');
            }
          }
        },
      ]
    );
  };

  const handleSubmitReport = async (reportData) => {
    try {
      const username = await AsyncStorage.getItem('genuineFitUsername');
      const key = `genuineFitReports_${username}`;
      const existing = await AsyncStorage.getItem(key);
      const parsed = existing ? JSON.parse(existing) : [];
      const updated = [
        {
          ...reportData,
          username,
          timestamp: new Date().toISOString(),
        },
        ...parsed,
      ];
      await AsyncStorage.setItem(key, JSON.stringify(updated));
      Alert.alert('Report Submitted', 'Thank you for reporting this fake item. Your report helps protect the community.');
      setShowModal(false);
    } catch (error) {
      console.error('Error saving report:', error);
      Alert.alert('Error', 'Failed to submit report. Please try again.');
    }
  };

  // Calculate all session stats from the complete history (not filtered)
  const allSessions = groupBySession(history);
  const totalSessionCount = allSessions.length;
  const authenticSessions = allSessions.filter(g => getSessionStatus(g) === 'REAL').length;
  const fakeSessions = allSessions.filter(g => getSessionStatus(g) === 'FAKE').length;
  const otherSessions = allSessions.filter(g => getSessionStatus(g) === 'NOT_NIKE').length;

  // Filter sessions for display based on filter and search
  const filteredSessions = allSessions.filter(group => {
    const status = getSessionStatus(group);
    const matchesFilter = filter === 'all' || 
                         (filter === 'authentic' && status === 'REAL') ||
                         (filter === 'fake' && status === 'FAKE') ||
                         (filter === 'other' && status === 'NOT_NIKE');
    
    const matchesSearch = !searchText || 
                         group[0].timestamp.toLowerCase().includes(searchText.toLowerCase()) ||
                         new Date(group[0].timestamp).toLocaleDateString().includes(searchText);
    
    return matchesFilter && matchesSearch;
  });

  const total = history.length;
  const authentic = history.filter(h => h.predicted_class === 'real_nike').length;
  const suspicious = history.filter(h => h.predicted_class === 'fake_nike').length;
  const other = history.filter(h => h.predicted_class === 'not_nike').length;

  const getStatusBadge = (status) => {
    const styles = {
      'REAL': { bg: '#10B981', text: '#FFFFFF', label: 'AUTHENTIC' },
      'FAKE': { bg: '#EF4444', text: '#FFFFFF', label: 'COUNTERFEIT' },
      'NOT_NIKE': { bg: '#F59E0B', text: '#FFFFFF', label: 'WRONG TYPE' },
      'UNKNOWN': { bg: '#6B7280', text: '#FFFFFF', label: 'UNKNOWN' },
    };
    return styles[status] || styles['UNKNOWN'];
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {/* Header Section */}
        <View style={styles.headingContainer}>
          <Text style={styles.heading}>Authentication History</Text>
          <Text style={styles.subheading}>
            {username}'s verification history • {totalSessionCount} session{totalSessionCount !== 1 ? 's' : ''}
          </Text>
        </View>

        {/* Enhanced Stats Row - These should always show total counts */}
        <View style={styles.statsRow}>
          <StatCard label="Total Sessions" value={totalSessionCount} color="#64748B" />
          <StatCard label="Authentic" value={authenticSessions} color="#10B981" />
          <StatCard label="Fakes" value={fakeSessions} color="#EF4444" />
          <StatCard label="Other" value={otherSessions} color="#F59E0B" />
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.search}
            placeholder="Search by date or time..."
            placeholderTextColor="#64748B"
            value={searchText}
            onChangeText={setSearchText}
          />
          <TouchableOpacity style={styles.clearBtn} onPress={handleClearHistory}>
            <Text style={styles.clearText}> Clear All</Text>
          </TouchableOpacity>
        </View>

        {/* Filter Buttons */}
        <View style={styles.filters}>
          {[
            { key: 'all', label: 'All Sessions'},
            { key: 'authentic', label: 'Authentic'},
            { key: 'fake', label: 'Fakes' },
            { key: 'other', label: 'Other' }
          ].map(f => (
            <TouchableOpacity
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={[styles.filterBtn, filter === f.key && styles.filterBtnActive]}
            >
              <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Results */}
        {filteredSessions.length === 0 ? (
          <View style={styles.noResults}>
            <Text style={styles.noResultsIcon}>🔍</Text>
            <Text style={styles.noText}>
              {searchText ? 'No results found' : 'No verification history yet'}
            </Text>
            <Text style={styles.noSub}>
              {searchText ? 'Try a different search term' : 'Start verifying shoes to see your history here'}
            </Text>
          </View>
        ) : (
          filteredSessions.map((group, idx) => {
            const status = getSessionStatus(group);
            const badge = getStatusBadge(status);
            const confidence = getConfidence(group);
            
            return (
              <View key={idx} style={styles.resultCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.statusRow}>
                    <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                      <Text style={[styles.statusLabel, { color: badge.text }]}>
                        {badge.label}
                      </Text>
                    </View>
                    <Text style={styles.confidenceText}>{confidence}% confidence</Text>
                  </View>
                  
                  {status === 'FAKE' && (
                    <TouchableOpacity 
                      style={styles.reportBtn}
                      onPress={() => {
                        setReportImages(group);
                        setShowModal(true);
                      }}
                    >
                      <Text style={styles.reportText}> Report Seller</Text>
                    </TouchableOpacity>
                  )}
                </View>

                <Text style={styles.dateText}>
                  {new Date(group[0].timestamp).toLocaleDateString('en-US', {
                    weekday: 'short',
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </Text>

                <View style={styles.sessionInfo}>
                  <Text style={styles.sessionInfoText}>
                    {group.length} image{group.length > 1 ? 's' : ''} analyzed
                  </Text>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.imageRow}>
                    {group.map((item, i) => (
                      <View key={i} style={styles.imageContainer}>
                        <Image source={{ uri: item.uri }} style={styles.imageThumb} />
                        <View style={[
                          styles.imageStatus, 
                          { backgroundColor: getStatusBadge(item.predicted_class === 'real_nike' ? 'REAL' : 
                                                           item.predicted_class === 'fake_nike' ? 'FAKE' : 'NOT_NIKE').bg }
                        ]}>
                          <Text style={styles.imageStatusText}>
                            {item.predicted_class === 'real_nike' ? '✅' : 
                             item.predicted_class === 'fake_nike' ? '❌' : '⚠️'}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </ScrollView>
              </View>
            );
          })
        )}
      </Animated.View>

      <ReportModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handleSubmitReport}
        images={reportImages.filter(r => r.predicted_class === 'fake_nike')}
      />
    </ScrollView>
  );
}

function StatCard({ label, value, color, icon }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  content: {
    padding: 16,
    marginBottom: 40,
  },
  headingContainer: {
    marginBottom: 20,
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#F8FAFC',
    marginBottom: 4,
  },
  subheading: {
    fontSize: 14,
    color: '#94A3B8',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 9,
  },
  statCard: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
   
    alignItems: 'center',
    flex: 1,
    borderWidth: 1,
    borderColor: '#334155',
  },
  statIcon: {
    fontSize: 10,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 11,
    color: '#64748B',
    textAlign: 'center',
    fontWeight: '500',
    marginBottom: 5,
  },
  searchContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 12,
  },
  search: {
    flex: 1,
    backgroundColor: '#1E293B',
    borderRadius: 12,
    color: '#F8FAFC',
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#334155',
  },
  clearBtn: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    justifyContent: 'center',
  },
  clearText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  filters: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    flex: 1,
  },
  filterBtnActive: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  
  filterText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
    flex: 1,
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  noResults: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  noResultsIcon: {
    fontSize: 48,
    marginBottom: 16,
    opacity: 0.5,
  },
  noText: {
    color: '#94A3B8',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  noSub: {
    color: '#64748B',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  resultCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  confidenceText: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
  },
  reportBtn: {
    backgroundColor: '#7C2D12',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 8,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reportText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  dateText: {
    fontSize: 13,
    color: '#94A3B8',
    marginBottom: 8,
  },
  sessionInfo: {
    marginBottom: 12,
  },
  sessionInfoText: {
    fontSize: 12,
    color: '#64748B',
  },
  imageRow: {
    flexDirection: 'row',
    gap: 10,
    paddingRight: 16,
  },
  imageContainer: {
    position: 'relative',
  },
  imageThumb: {
    width: 62,
    height: 62,
    borderRadius: 12,
    backgroundColor: '#334155',
  },
  imageStatus: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageStatusText: {
    fontSize: 10,
  },
});