import { Tabs } from 'expo-router';
import React from 'react';
import { Platform, useColorScheme as RNUseColorScheme } from 'react-native';

import { IconSymbol } from '@/components/ui/IconSymbol';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TabLayout() {
  // Use React Native's built-in color scheme hook for more reliability
  const colorScheme = RNUseColorScheme();
  const isDark = colorScheme === 'dark';
  
  // Theme-aware colors
  const colors = {
    // Tab bar colors
    tabBarActive: isDark ? '#0A84FF' : '#007AFF', // Brighter blue for dark mode
    tabBarInactive: isDark ? '#8E8E93' : '#8E8E93', // Same gray works for both
    tabBarBackground: isDark ? 'oklch(0.208 0.042 265.755)' : '#FFFFFF',
    tabBarBorder: isDark ? '#38383A' : '#E5E5E5',
    
    // Background colors
    background: isDark ? '#121214' : '#FFFFFF',
  };

  return (
    <SafeAreaView className='flex-1 bg-white dark:bg-gray-900'>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: colors.tabBarActive,
          tabBarInactiveTintColor: colors.tabBarInactive,
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.tabBarBackground,
            borderTopColor: colors.tabBarBorder,
            elevation: 0, // Remove Android shadow
            shadowOpacity: isDark ? 0.4 : 0.1, // Stronger shadow for dark mode
            shadowOffset: { width: 0, height: -1 },
            shadowRadius: 2,
            height: 55, // Consistent height
            paddingBottom: Platform.OS === 'ios' ? 20 : 5, // Extra padding for iOS
          },
        }}
      >
        <Tabs.Screen
          name="threads"
          options={{
            title: 'Ideas',
            tabBarIcon: ({ color }) => (
              <IconSymbol size={26} name="lightbulb" color={color} />
            ),
            tabBarLabelStyle: { fontSize: 12 },
          }}
        />
        <Tabs.Screen
          name="community-threads"
          options={{
            title: 'Community',
            tabBarIcon: ({ color }) => (
              <IconSymbol size={26} name="person.2.wave.2" color={color} />
            ),
            tabBarLabelStyle: { fontSize: 12 },
          }}
        />
      </Tabs>
    </SafeAreaView>
  );
}