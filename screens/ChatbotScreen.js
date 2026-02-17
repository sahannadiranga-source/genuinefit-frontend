import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Animated,
  Dimensions,
  Image,
  Keyboard
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import axios from 'axios';

const { width, height } = Dimensions.get('window');

export default function ChatbotScreen() {
  const [messages, setMessages] = useState([
    {
      type: 'bot',
      text:
        "Hi! I'm your GenuineFit AI assistant.How can I help you today?",
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const scrollViewRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    // Keyboard event listeners
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
        // Scroll to bottom when keyboard appears
        setTimeout(() => {
          scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    );

    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
      }
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = {
      type: 'user',
      text: input,
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Scroll to bottom after adding user message
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);

    try {
      const res = await axios.post('http://10.7.2.193:5000/chat', {
        message: input,
      });

      const reply = res.data.reply;

      const botMsg = {
        type: 'bot',
        text: reply,
        timestamp: new Date().toLocaleTimeString(),
      };

      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    } catch (err) {
      const errorMsg = {
        type: 'bot',
        text: '⚠️ Sorry, GenuinefitCHAT is currently unavailable. Please try again later.',
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
      setIsTyping(false);
    }

    // Scroll to bottom after adding bot message
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const TypingIndicator = () => (
    <View style={[styles.msgBubble, styles.botBubble, styles.typingBubble]}>
      <View style={styles.typingDots}>
        <View style={[styles.dot, styles.dot1]} />
        <View style={[styles.dot, styles.dot2]} />
        <View style={[styles.dot, styles.dot3]} />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
          <View style={styles.headerContent}>
            
          <View style={styles.logoContainer}>
            <Image source={require('../assets/logo.png')} style={styles.logo} />
                      
          </View>
            <View style={styles.titleContainer}>
              <Text style={styles.title}>AI Assistant</Text>
              <Text style={styles.subtitle}>Shoe Authentication Expert</Text>
              <View style={styles.statusIndicator}>
                <View style={styles.onlineStatus} />
                <Text style={styles.statusText}>Online</Text>
              </View>
            </View>
          </View>
          <View style={styles.headerGradient} />
        </Animated.View>

        <ScrollView 
          ref={scrollViewRef}
          style={styles.chatArea} 
          contentContainerStyle={styles.chatContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {messages.map((msg, i) => (
            <Animated.View
              key={i}
              style={[
                styles.msgBubble,
                msg.type === 'user' ? styles.userBubble : styles.botBubble,
              ]}
            >
              {msg.type === 'bot' && (
                <View style={styles.botAvatar}>
                   <Image source={require('../assets/logo.png')} style={styles.botAvatar} />
                </View>
              )}
              <View style={[
                styles.msgContent,
                msg.type === 'user' ? styles.userMsgContent : styles.botMsgContent
              ]}>
                <Text style={[
                  styles.msgText,
                  msg.type === 'user' ? styles.userText : styles.botText
                ]}>
                  {msg.text}
                </Text>
                <Text style={[
                  styles.time,
                  msg.type === 'user' ? styles.userTime : styles.botTime
                ]}>
                  {msg.timestamp}
                </Text>
              </View>
            </Animated.View>
          ))}
          {isTyping && <TypingIndicator />}
        </ScrollView>

        <View style={styles.inputWrapper}>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Ask about shoe authenticity..."
              placeholderTextColor="#64748B"
              value={input}
              onChangeText={setInput}
              multiline
              maxLength={500}
              onFocus={() => {
                setTimeout(() => {
                  scrollViewRef.current?.scrollToEnd({ animated: true });
                }, 200);
              }}
            />
            <TouchableOpacity 
              onPress={handleSend} 
              style={[
                styles.sendBtn,
                input.trim() ? styles.sendBtnActive : styles.sendBtnInactive
              ]}
              disabled={!input.trim()}
            >
              <FontAwesome5 
                name="paper-plane" 
                size={18} 
                color={input.trim() ? '#fff' : '#64748B'} 
              />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    position: 'relative',
    overflow: 'hidden',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
  },
 logoContainer: {
    position: 'relative',
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#dc2626',
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 2,
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 14,
    marginBottom: 4,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  onlineStatus: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
    marginRight: 6,
  },
  statusText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '500',
  },
  headerGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: '#dc2626',
    opacity: 0.3,
  },
  chatArea: {
    flex: 1,
  },
  chatContent: {
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 100 : 120, // Account for tab bar
  },
  msgBubble: {
    marginVertical: 8,
    maxWidth: '85%',
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  botBubble: {
    alignSelf: 'flex-start',
  },
  userBubble: {
    alignSelf: 'flex-end',
    flexDirection: 'row-reverse',
  },
  botAvatar: {
    width: 34,
    height: 34,
    borderRadius: 42,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 2,
    marginTop: 1,
  },
  msgContent: {
    flex: 1,
    borderRadius: 20,
    padding: 16,
    position: 'relative',
  },
  botMsgContent: {
    backgroundColor: '#1E293B',
  },
  userMsgContent: {
    backgroundColor: '#dc2626',
    marginLeft: 32,
  },
  msgText: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 6,
  },
  botText: {
    color: '#F8FAFC',
  },
  userText: {
    color: '#F8FAFC',
  },
  time: {
    fontSize: 11,
    opacity: 0.7,
  },
  botTime: {
    color: '#94A3B8',
    textAlign: 'left',
  },
  userTime: {
    color: '#E2E8F0',
    textAlign: 'right',
  },
  typingBubble: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 16,
    marginLeft: 32,
  },
  typingDots: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#64748B',
    marginHorizontal: 2,
  },
  dot1: {
    animationDelay: '0s',
  },
  dot2: {
    animationDelay: '0.2s',
  },
  dot3: {
    animationDelay: '0.4s',
  },
  inputWrapper: {
    paddingHorizontal: 20,
    paddingVertical: 5,
    backgroundColor: '#0F172A',
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    paddingBottom: Platform.OS === 'ios' ? 70 : 70, // Account for tab bar height
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#1E293B',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#334155',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  input: {
    flex: 1,
    color: '#F8FAFC',
    fontSize: 16,
    maxHeight: 100,
    paddingBottom: 10,
    lineHeight: 22,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  sendBtnActive: {
    backgroundColor: '#dc2626',
    shadowColor: '#dc2626',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sendBtnInactive: {
    backgroundColor: '#334155',
  },
   
});