import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, Image, TouchableOpacity, Alert, Animated, Dimensions, RefreshControl
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Trash2, Calendar, User, Store, ExternalLink, AlertTriangle, Shield, FileText  } from 'lucide-react-native';

const { width } = Dimensions.get('window');

export default function ReportScreen() {
  const [reports, setReports] = useState([]);
  const [username, setUsername] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadReports();
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const loadReports = async () => {
    const user = await AsyncStorage.getItem('genuineFitUsername');
    setUsername(user || '');
    const stored = await AsyncStorage.getItem('genuineFitCommunityReports');
    setReports(stored ? JSON.parse(stored) : []);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadReports();
    setRefreshing(false);
  };

  const handleDelete = async (index) => {
    Alert.alert('Delete Report', 'Are you sure you want to delete this report?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          const updatedReports = reports.filter((_, i) => i !== index);
          setReports(updatedReports);
          await AsyncStorage.setItem('genuineFitCommunityReports', JSON.stringify(updatedReports));

          const userKey = `genuineFitReports_${username}`;
          const userReportsRaw = await AsyncStorage.getItem(userKey);
          const userReports = userReportsRaw ? JSON.parse(userReportsRaw) : [];
          const updatedUserReports = userReports.filter((_, i) => i !== index);
          await AsyncStorage.setItem(userKey, JSON.stringify(updatedUserReports));
        }
      },
    ]);
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.ceil(Math.abs(now - date) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  const ReportCard = ({ item, index }) => {
    const itemAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.timing(itemAnim, {
        toValue: 1,
        duration: 400,
        delay: index * 100,
        useNativeDriver: true,
      }).start();
    }, []);

    return (
      <Animated.View style={[styles.card, {
        opacity: itemAnim,
        transform: [{ translateY: itemAnim.interpolate({ inputRange: [0, 1], outputRange: [50, 0] }) }],
      }]}>        
        <View style={styles.headerRow}>
          <View style={styles.statusContainer}>
            <AlertTriangle size={14} color="#DC2626" />
            <Text style={styles.fakeBadge}>FAKE DETECTED</Text>
          </View>
          <View style={styles.dateContainer}>
            <Calendar size={12} color="#64748B" />
            <Text style={styles.dateText}>{formatDate(item.timestamp)}</Text>
          </View>
        </View>

        <View style={styles.contentContainer}>
          <InfoRow icon={<Store size={16} color="#64748B" />} label="Seller:" value={item.seller} />
          <InfoRow icon={<ExternalLink size={16} color="#64748B" />} label="Source:" value={item.source} />
          <InfoRow
            icon={<User size={16} color="#64748B" />}
            label="Reported by:"
            value={item.username === username ? 'You' : item.username}
            color={item.username === username ? '#10B981' : '#64748B'}
          />
          <InfoRow icon={<FileText size={16} color="#64748B" />} label="Notes:" value={item.notes} />

        </View>

        {Array.isArray(item.images) && item.images.length > 0 && (
          <View style={styles.imageContainer}>
            <Text style={styles.imageLabel}>Evidence Photos:</Text>
            <View style={styles.imageRow}>
              {item.images.slice(0, 5).map((img, i) => (
                <View key={i} style={styles.imageWrapper}>
                  <Image source={{ uri: img.uri }} style={styles.thumb} />
                  <View style={styles.imageOverlay} />
                </View>
              ))}
            </View>
          </View>
        )}

        {item.username === username && (
          <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(index)}>
            <Trash2 size={14} color="#fff" />
            <Text style={styles.deleteText}>Delete Report</Text>
          </TouchableOpacity>
        )}
      </Animated.View>
    );
  };

  const InfoRow = ({ icon, label, value, color = '#fff' }) => (
    <View style={styles.infoRow}>
      {icon}
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, { color }]}>{value}</Text>
    </View>
  );

  const EmptyState = () => (
    <Animated.View style={[styles.emptyContainer, { opacity: fadeAnim }]}>      
      <View style={styles.emptyIconContainer}><Shield size={48} color="#64748B" /></View>
      <Text style={styles.emptyTitle}>No Reports Yet</Text>
      <Text style={styles.emptySubtitle}>When community members report fake Nike shoes, they'll appear here.</Text>
      <Text style={styles.emptyNote}>Help keep the community safe by reporting suspicious products</Text>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>        
        <View style={styles.titleContainer}>
          {/* <Shield size={32} color="#DC2626" /> */}
          <View style={styles.logoContainer}>
            <Image source={require('../assets/logo.png')} style={styles.logo} />
          </View>
          <View style={styles.titleTextContainer}>
            <Text style={styles.title}>Community Reports</Text>
            <View style={styles.badge}><Text style={styles.badgeText}>{reports.length}</Text></View>
          </View>
        </View>
        <Text style={styles.subtitle}>Help keep the community safe by reporting fake Nike products</Text>
      </Animated.View>

      {reports.length === 0 ? (
        <EmptyState />
      ) : (
        <FlatList
          data={reports}
          keyExtractor={(_, i) => i.toString()}
          renderItem={({ item, index }) => <ReportCard item={item} index={index} />}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#DC2626" colors={["#DC2626"]} />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}



const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    marginTop: 22,
  },
  titleTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginRight: 12,
  },
  badge: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 24,
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 16,
    color: '#64748B',
    lineHeight: 22,
  },
  listContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  fakeBadge: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 12,
    color: '#64748B',
    marginLeft: 4,
  },
  contentContainer: {
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    color: '#64748B',
    fontSize: 14,
    marginLeft: 8,
    marginRight: 8,
  },
  infoValue: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  imageContainer: {
    marginBottom: 16,
  },
  imageLabel: {
    color: '#64748B',
    fontSize: 14,
    marginBottom: 8,
  },
  imageRow: {
    flexDirection: 'row',
    gap: 8,
  },
  imageWrapper: {
    position: 'relative',
  },
  thumb: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: '#334155',
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: 12,
  },

  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DC2626',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  deleteText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#334155',
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 8,
  },
  emptyNote: {
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 20,
    fontStyle: 'italic',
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
});