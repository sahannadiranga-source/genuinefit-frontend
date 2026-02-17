// screens/AuthScreen.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Animated, Image, Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome, MaterialCommunityIcons, Entypo } from '@expo/vector-icons';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { LinearGradient } from 'expo-linear-gradient';
import { account } from '../utils/appwriteConfig';
import { ID } from 'appwrite';

// --- helpers ---
const ensureLoggedOut = async () => {
  try {
    await account.deleteSession('current'); // no-op if no session
  } catch (_) {}
};

export default function AuthScreen({ navigation }) {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  });

  const nameRef = useRef();
  const emailRef = useRef();
  const passwordRef = useRef();
  const scaleAnimation = useRef(new Animated.Value(1)).current;
  const fadeAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnimation, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleSubmit = async () => {
    const { username, email, password } = formData;

    // Basic validation
    if (!email || !password || (!isLogin && !username)) {
      Alert.alert('Missing Fields', 'Please fill all required fields.');
      return;
    }
    if (!isLogin && username.length < 2) {
      Alert.alert('Invalid Name', 'Name must be at least 2 characters long.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Invalid Password', 'Password must be at least 6 characters long.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    setIsLoading(true);

    Animated.sequence([
      Animated.timing(scaleAnimation, { toValue: 0.95, duration: 100, useNativeDriver: true }),
      Animated.timing(scaleAnimation, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();

    try {
      // Always start from a clean state
      await ensureLoggedOut();

      if (isLogin) {
        // Login flow
        await account.createEmailSession(email, password); // or createEmailPasswordSession on newer SDKs

        const storedUsername = await AsyncStorage.getItem(`username_for_${email}`);
        await AsyncStorage.setItem('genuineFitUsername', storedUsername || 'User');
        await AsyncStorage.setItem('genuineFitEmail', email);

        navigation.replace('Main');
      } else {
        // Signup flow
        const userId = ID.unique();
        await account.create(userId, email, password, username);
        await account.createEmailSession(email, password);

        await AsyncStorage.setItem(`username_for_${email}`, username);
        await AsyncStorage.setItem('genuineFitUsername', username);
        await AsyncStorage.setItem('genuineFitEmail', email);

        navigation.replace('Main');
      }
    } catch (error) {
      console.log('Appwrite Auth Error:', error);
      Alert.alert('Auth Error', error.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleAuthMode = () => {
    setIsLogin(!isLogin);
    setFormData({ username: '', email: '', password: '' });
    setShowPassword(false);
  };

  return (
    <LinearGradient colors={['#0f172a', '#1e293b', '#334155']} style={styles.gradient}>
      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.container}
        enableOnAndroid
        extraScrollHeight={Platform.OS === 'ios' ? 20 : 80}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.logoContainer, { opacity: fadeAnimation }]}>
          <Image source={require('../assets/logo.png')} style={styles.logoImage} resizeMode="contain" />
          <Text style={styles.logoText}>GenuineFit</Text>
          <Text style={styles.logoSubtext}>Verify. Trust. Wear.</Text>
        </Animated.View>

        <Animated.View style={[styles.card, { opacity: fadeAnimation }]}>
          <View style={styles.cardHeader}>
            <Text style={styles.title}>{isLogin ? 'Welcome Back!' : 'Join GenuineFit'}</Text>
            <Text style={styles.subtitle}>
              {isLogin ? 'Sign in to access your account' : 'Create your account to start verifying authenticity'}
            </Text>
          </View>

          <View style={styles.formContainer}>
            {!isLogin && (
              <View style={styles.inputContainer}>
                <View style={styles.inputWrapper}>
                  <FontAwesome name="user" size={20} color="#64748b" style={styles.icon} />
                  <TextInput
                    ref={nameRef}
                    style={styles.input}
                    placeholder="Full Name"
                    placeholderTextColor="#64748b"
                    value={formData.username}
                    onChangeText={(text) => setFormData({ ...formData, username: text })}
                    returnKeyType="next"
                    onSubmitEditing={() => emailRef.current?.focus()}
                  />
                </View>
              </View>
            )}

            <View style={styles.inputContainer}>
              <View style={styles.inputWrapper}>
                <MaterialCommunityIcons name="email-outline" size={20} color="#64748b" style={styles.icon} />
                <TextInput
                  ref={emailRef}
                  style={styles.input}
                  placeholder="Email Address"
                  placeholderTextColor="#64748b"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  textContentType="emailAddress"
                  value={formData.email}
                  onChangeText={(text) => setFormData({ ...formData, email: text })}
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                />
              </View>
            </View>

            <View style={styles.inputContainer}>
              <View style={styles.inputWrapper}>
                <Entypo name="lock" size={20} color="#64748b" style={styles.icon} />
                <TextInput
                  ref={passwordRef}
                  style={styles.input}
                  placeholder="Password"
                  placeholderTextColor="#64748b"
                  secureTextEntry={!showPassword}
                  value={formData.password}
                  onChangeText={(text) => setFormData({ ...formData, password: text })}
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                  <Entypo name={showPassword ? 'eye' : 'eye-with-line'} size={20} color="#64748b" />
                </TouchableOpacity>
              </View>
            </View>

            <Animated.View style={{ transform: [{ scale: scaleAnimation }] }}>
              <TouchableOpacity
                style={[styles.submitBtn, isLoading && styles.submitBtnDisabled]}
                onPress={handleSubmit}
                disabled={isLoading}
              >
                <LinearGradient
                  colors={isLoading ? ['#94a3b8', '#64748b'] : ['#dc2626', '#b91c1c']}
                  style={styles.submitGradient}
                >
                  <Text style={styles.submitText}>
                    {isLoading ? 'Processing...' : isLogin ? 'Sign In' : 'Create Account'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity style={styles.toggleContainer} onPress={toggleAuthMode}>
              <Text style={styles.toggle}>{isLogin ? "Don't have an account?" : 'Already have an account?'}</Text>
              <Text style={styles.toggleLink}>{isLogin ? 'Sign Up' : 'Sign In'}</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Text>
        </View>
      </KeyboardAwareScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center', padding: 20, paddingBottom: 40 },
  logoContainer: { alignItems: 'center', marginBottom: 40 },
  logoImage: { width: 120, height: 120, borderRadius: 200, justifyContent: 'center', alignItems: 'center', marginTop: 16 },
  logoText: { color: '#fff', fontSize: 32, fontWeight: 'bold', letterSpacing: 1 },
  logoSubtext: { color: '#94a3b8', fontSize: 14, marginTop: 4, letterSpacing: 2 },
  card: {
    backgroundColor: 'rgba(30, 41, 59, 0.9)',
    borderRadius: 24,
    padding: 0,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  cardHeader: { padding: 24, paddingBottom: 16, alignItems: 'center' },
  title: { color: '#fff', fontSize: 28, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { color: '#94a3b8', fontSize: 16, textAlign: 'center', lineHeight: 22 },
  formContainer: { padding: 24, paddingTop: 8 },
  inputContainer: { marginBottom: 20 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(51, 65, 85, 0.8)',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  icon: { marginRight: 12 },
  input: { flex: 1, color: '#fff', fontSize: 16 },
  eyeButton: { padding: 4 },
  submitBtn: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: '#dc2626',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  submitBtnDisabled: { shadowOpacity: 0.1 },
  submitGradient: { paddingVertical: 16, alignItems: 'center', justifyContent: 'center' },
  submitText: { color: '#fff', fontWeight: 'bold', fontSize: 16, letterSpacing: 0.5 },
  divider: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  dividerLine: { flex: 1, height: 1, backgroundColor: 'rgba(255, 255, 255, 0.1)' },
  dividerText: { color: '#64748b', paddingHorizontal: 16, fontSize: 14 },
  toggleContainer: { alignItems: 'center', padding: 16, borderRadius: 12, backgroundColor: 'rgba(51, 65, 85, 0.3)' },
  toggle: { color: '#94a3b8', fontSize: 14, marginBottom: 4 },
  toggleLink: { color: '#10b981', fontWeight: 'bold', fontSize: 16 },
  footer: { marginTop: 32, alignItems: 'center' },
  footerText: { color: '#64748b', fontSize: 12, textAlign: 'center', lineHeight: 16 },
});
