import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image, StatusBar, Animated
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { 
  ShieldCheck, 
  LogOut, 
  User, 
  Lock, 
  Bell, 
  HelpCircle, 
  ChevronRight,
  Settings,
  Shield,
  Star,
  Award
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function SettingsScreen() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [toast, setToast] = useState(null);
  const navigation = useNavigation();
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loadUser = async () => {
      const name = await AsyncStorage.getItem('genuineFitUsername');
      const mail = await AsyncStorage.getItem('genuineFitEmail');
      if (name) setUsername(name);
      if (mail) setEmail(mail);
    };
    loadUser();

    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  const showComingSoon = (title) => {
    setToast({ title, message: `${title} feature coming soon!` });
    setTimeout(() => setToast(null), 3000);
  };

  const handleLogout = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem('genuineFitUsername');
            await AsyncStorage.removeItem('genuineFitEmail');
            navigation.replace('Splash');
          },
        },
      ]
    );
  };

  const renderOption = (icon, label, sub, isLast = false) => (
    <TouchableOpacity
      onPress={() => showComingSoon(label)}
      style={[styles.optionTile, isLast && styles.lastOption]}
    >
      <View style={styles.optionLeft}>
        <View style={styles.optionIcon}>
          {icon}
        </View>
        <View style={styles.optionContent}>
          <Text style={styles.optionTitle}>{label}</Text>
          <Text style={styles.optionSub}>{sub}</Text>
        </View>
      </View>
      <ChevronRight size={20} color="#64748b" />
    </TouchableOpacity>
  );



  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
      
      <LinearGradient
        colors={['#0f172a', '#1e293b']}
        style={styles.headerGradient}
      >
        <View style={styles.headerContent}>
          <Text style={styles.header}>Profile</Text>
          <Text style={styles.subHeader}>Manage your GenuineFit account</Text>
        </View>
      </LinearGradient>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {toast && (
            <Animated.View style={styles.toast}>
              <LinearGradient
                colors={['#059669', '#047857']}
                style={styles.toastGradient}
              >
                <View style={styles.toastIcon}>
                  <ShieldCheck size={20} color="#fff" />
                </View>
                <View style={styles.toastContent}>
                  <Text style={styles.toastTitle}>{toast.title}</Text>
                  <Text style={styles.toastMessage}>{toast.message}</Text>
                </View>
              </LinearGradient>
            </Animated.View>
          )}

          <View style={styles.userCard}>
            <LinearGradient
              colors={['#1e293b', '#334155']}
              style={styles.userCardGradient}
            >
              <View style={styles.userInfo}>
                <View style={styles.avatarContainer}>
                  <LinearGradient
                    colors={['#dc2626', '#b91c1c']}
                    style={styles.avatar}
                  >
                    <Text style={styles.avatarText}>
                      {username.charAt(0).toUpperCase()}
                    </Text>
                  </LinearGradient>
                  <View style={styles.onlineIndicator} />
                </View>
                
                <View style={styles.userDetails}>
                  <Text style={styles.userName}>{username}</Text>
                  <Text style={styles.userEmail}>{email}</Text>
                  <View style={styles.verifiedBadge}>
                    <ShieldCheck size={14} color="#10b981" />
                    <Text style={styles.verifiedText}>Protecting the sneaker community</Text>
                  </View>
                </View>
              </View>
            </LinearGradient>
          </View>

         
          <View style={styles.optionsContainer}>
            <Text style={styles.sectionTitle}>Account Settings</Text>
            <View style={styles.optionsGroup}>
              {renderOption(
                <User size={20} color="#64748b" />,
                'Profile Settings',
                'Manage your account information'
              )}
              {renderOption(
                <Lock size={20} color="#64748b" />,
                'Privacy & Security',
                'Control your privacy settings'
              )}
              {renderOption(
                <Bell size={20} color="#64748b" />,
                'Notifications',
                'Manage notification preferences',
                true
              )}
            </View>
          </View>

          <View style={styles.optionsContainer}>
            <Text style={styles.sectionTitle}>Support</Text>
            <View style={styles.optionsGroup}>
              {renderOption(
                <HelpCircle size={20} color="#64748b" />,
                'Help & Support',
                'Get help and contact support',
                true
              )}
            </View>
          </View>

          <View style={styles.footerCard}>
            <LinearGradient
              colors={['#1e293b', '#334155']}
              style={styles.footerGradient}
            >
              <View style={styles.footerIcon}>
                <ShieldCheck size={24} color="#10b981" />
              </View>
              <Text style={styles.footerTitle}>GenuineFit</Text>
              <Text style={styles.footerSub}>Version 1.0.0 – Protecting authentic sneaker culture</Text>
              <View style={styles.footerLinks}>
                <TouchableOpacity onPress={() => showComingSoon('Terms')}>
                  <Text style={styles.footerLink}>Terms of Service</Text>
                </TouchableOpacity>
                <Text style={styles.footerDivider}>•</Text>
                <TouchableOpacity onPress={() => showComingSoon('Privacy')}>
                  <Text style={styles.footerLink}>Privacy Policy</Text>
                </TouchableOpacity>
                <Text style={styles.footerDivider}>•</Text>
                <TouchableOpacity onPress={() => showComingSoon('About')}>
                  <Text style={styles.footerLink}>About</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>

          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <LinearGradient
              colors={['#dc2626', '#b91c1c']}
              style={styles.logoutGradient}
            >
              <LogOut size={18} color="#fff" style={styles.logoutIcon} />
              <Text style={styles.logoutText}>Sign Out</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  headerGradient: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerContent: {
    alignItems: 'center',
  },
  header: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subHeader: {
    color: '#94a3b8',
    fontSize: 16,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  content: {
    padding: 20,
  },
  toast: {
    borderRadius: 16,
    marginBottom: 20,
    overflow: 'hidden',
  },
  toastGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  toastIcon: {
    marginRight: 12,
  },
  toastContent: {
    flex: 1,
  },
  toastTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 2,
  },
  toastMessage: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
  },
  userCard: {
    borderRadius: 20,
    marginBottom: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  userCardGradient: {
    padding: 20,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#dc2626',
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  avatarText: {
    color: '#fff',
    fontSize: 26,
    fontWeight: 'bold',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#10b981',
    borderWidth: 2,
    borderColor: '#1e293b',
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  userEmail: {
    color: '#94a3b8',
    fontSize: 14,
    marginBottom: 8,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  verifiedText: {
    color: '#10b981',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#1e293b',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statNumber: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    color: '#94a3b8',
    fontSize: 12,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 16,
  },
  optionsContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    marginLeft: 4,
  },
  optionsGroup: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    overflow: 'hidden',
  },
  optionTile: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  lastOption: {
    borderBottomWidth: 0,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  optionSub: {
    color: '#94a3b8',
    fontSize: 14,
  },
  footerCard: {
    borderRadius: 16,
    marginBottom: 20,
    overflow: 'hidden',
  },
  footerGradient: {
    padding: 20,
    alignItems: 'center',
  },
  footerIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  footerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  footerSub: {
    color: '#94a3b8',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 12,
  },
  footerLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  footerLink: {
    color: '#64748b',
    fontSize: 12,
  },
  footerDivider: {
    color: '#64748b',
    fontSize: 12,
    marginHorizontal: 8,
  },
  logoutBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#dc2626',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  logoutGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  logoutIcon: {
    marginRight: 8,
  },
  logoutText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});