import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';

import { IconSymbol } from '@/components/ui/IconSymbol';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import NavigationBackButton from '@/components/ui/NavigationBackButton.jsx';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        // headerShown: false,
        tabBarStyle: Platform.select({
          ios: {
            // Use a transparent background on iOS to show the blur effect
            position: 'absolute',
          },
          default: {},
        }),
      }}>

      <Tabs.Screen
        name="tasks"
        options={{
          title: 'Tasks',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="list.bullet" color={color} />,
          headerTitle: '',
          headerLeft: () => <NavigationBackButton/>,
        }}
      />
      <Tabs.Screen
        name="product"
        options={{
          title: 'Product',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="cube.box" color={color} />,
          headerTitle: '',
          headerLeft: () => <NavigationBackButton />,
        }}
      />
      <Tabs.Screen
        name="prd"
        options={{
          title: 'Sell',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="megaphone" color={color} />,
          headerTitle: '',
          headerLeft: () => <NavigationBackButton/>,
        }}
      />
    </Tabs>
  );
}
