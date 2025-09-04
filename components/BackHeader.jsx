import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';

const BackHeader = ({ title, subtitle, rightComponent }) => {
  const navigation = useNavigation();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
      <View className="flex-row items-center justify-between px-4 h-14">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="p-2 -ml-2 mr-2 rounded-full"
            hitSlop={{ top: 15, right: 15, bottom: 15, left: 15 }}
          >
            <Ionicons 
              name="chevron-back" 
              size={24} 
              color={isDark ? '#E5E7EB' : '#1F2937'} 
            />
          </TouchableOpacity>
          
          <View>
            <Text className="text-lg font-bold text-gray-900 dark:text-white">
              {title}
            </Text>
            {subtitle && (
              <Text className="text-sm text-gray-500 dark:text-gray-400">
                {subtitle}
              </Text>
            )}
          </View>
        </View>
        
        {rightComponent && (
          <View>
            {rightComponent}
          </View>
        )}
      </View>
    </View>
  );
};

export default BackHeader;