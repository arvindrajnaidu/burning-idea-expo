import { Stack, Tabs, useNavigation } from 'expo-router';
import React from 'react';
import { Pressable } from 'react-native';
import { useColorScheme } from '@/hooks/useColorScheme';
import { IconSymbol } from '@/components/ui/IconSymbol';
import { Colors } from '@/constants/Colors';

export default function NavigationBackButton({backRouteName}) {
    const colorScheme = useColorScheme();
    const navigation = useNavigation();
  
  return (
    <Pressable onPress={() => backRouteName ? navigation.navigate(backRouteName): navigation.goBack()} className='p-2'>
      <IconSymbol
        name="chevron.left"
        size={24}
        color={colorScheme === 'dark' ? Colors.dark.text : Colors.light.text}
      />
    </Pressable>
  );
}
