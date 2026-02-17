import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, StyleSheet, Platform } from 'react-native';
import HomeScreen from '../screens/HomeScreen';
import HistoryScreen from '../screens/HistoryScreen';
import ChatbotScreen from '../screens/ChatbotScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { FontAwesome5, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const Tab = createBottomTabNavigator();

// Custom Tab Bar Background Component
const TabBarBackground = () => (
  <LinearGradient
    colors={['#0f172a', '#1e293b']}
    style={StyleSheet.absoluteFillObject}
  />
);

// Custom Tab Icon Component with animated background
const TabIcon = ({ name, library = 'FontAwesome5', color, size, focused }) => {
  let IconComponent;
  
  switch (library) {
    case 'Ionicons':
      IconComponent = Ionicons;
      break;
    case 'MaterialCommunityIcons':
      IconComponent = MaterialCommunityIcons;
      break;
    default:
      IconComponent = FontAwesome5;
  }

  return (
    <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
      {focused && (
        <LinearGradient
          colors={['#dc2626', '#b91c1c']}
          style={styles.activeBackground}
        />
      )}
      <IconComponent 
        name={name} 
        size={focused ? 24 : 22} 
        color={color}
        style={styles.icon}
      />
      {focused && <View style={styles.activeDot} />}
    </View>
  );
};

export default function BottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: 'transparent',
          borderTopWidth: 0,
          elevation: 0,
          height: Platform.OS === 'ios' ? 65 : 70,
          paddingBottom: Platform.OS === 'ios' ? 20 : 10,
          paddingTop: 3,
          paddingHorizontal: 15,
          position: 'absolute',
          borderTopColor: 'rgba(255, 255, 255, 0.1)',
          borderTopWidth: 1,
        },
        tabBarBackground: () => <TabBarBackground />,
        tabBarActiveTintColor: '#fff',
        tabBarInactiveTintColor: '#64748b',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 4,
        },
        tabBarHideOnKeyboard: true,
        tabBarIcon: ({ color, focused }) => {
          let iconName;
          let iconLibrary = 'FontAwesome5';

          switch (route.name) {
            case 'Home':
              iconName = 'home';
              iconLibrary = 'Ionicons';
              break;
            case 'History':
              iconName = 'history';
              iconLibrary = 'MaterialCommunityIcons';
              break;
            case 'AI Chat':
              iconName = 'robot';
              iconLibrary = 'MaterialCommunityIcons';
              break;
            case 'Profile':
              iconName = 'account-circle';
              iconLibrary = 'MaterialCommunityIcons';
              break;
            default:
              iconName = 'circle';
          }

          return (
            <TabIcon
              name={iconName}
              library={iconLibrary}
              color={color}
              focused={focused}
            />
          );
        },
        tabBarItemStyle: {
          paddingVertical: 5,
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
        }}
      />
      <Tab.Screen 
        name="History" 
        component={HistoryScreen}
        options={{
          tabBarLabel: 'History',
        }}
      />
      <Tab.Screen 
        name="AI Chat" 
        component={ChatbotScreen}
        options={{
          tabBarLabel: 'AI Chat',
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 50,
    height: 32,
    borderRadius: 16,
    marginBottom: 2,
    position: 'relative',
  },
  activeIconContainer: {
    transform: [{ scale: 1.1 }],
  },
  activeBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
    opacity: 0.15,
  },
  icon: {
    zIndex: 1,
  },
  activeDot: {
    position: 'absolute',
    bottom: -1,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#dc2626',
  },
});