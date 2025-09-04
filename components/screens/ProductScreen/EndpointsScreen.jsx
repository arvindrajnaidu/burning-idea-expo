import React, { useState, useRef, useEffect, useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';

import { useNavigation } from '@react-navigation/native';
import { AssistantContext } from '../../../providers/AssistantProvider';
import BIButton from '@/components/ui/BIButton';
import BIText from '@/components/ui/BIText';

const { width } = Dimensions.get('window');

const EndpointsScreen = () => {
  const [activeTab, setActiveTab] = useState('production');
  const tabAnimatedValue = useRef(new Animated.Value(0)).current;
  const { currentThread, cloneThread } = useContext(AssistantContext);
  const navigation = useNavigation();
  const [apiUrlCopied, setApiUrlCopied] = useState(false);
  const [webUrlCopied, setWebUrlCopied] = useState(false);
  const [isCloning, setIsCloning] = useState(false);

  // Calculate dimensions
  const containerPadding = 2;
  const toggleWidth = (width - 32) / 2; // Full width minus margins, divided by 2 for each tab

  // Start animation when tab changes
  useEffect(() => {
    Animated.spring(tabAnimatedValue, {
      toValue: activeTab === 'production' ? 0 : 1,
      tension: 70,
      friction: 10,
      useNativeDriver: true,
    }).start();
  }, [activeTab, tabAnimatedValue]);

  // Define the buttons for each category
  const categories = [
    { id: 'docs', name: 'Docs', icon: 'document-text' },
    { id: 'app-users', name: 'Users', icon: 'people' },
    { id: 'data', name: 'Data', icon: 'server' },
    { id: 'tests', name: 'Tests', icon: 'analytics', env: 'staging' },
    {
      id: 'analytics',
      name: 'Analytics',
      icon: 'bar-chart',
      env: 'production',
    },
    { id: 'secrets', name: 'Secrets', icon: 'key' },
  ];

  // Navigation handler for category buttons
  const handleCategoryPress = (category) => {
    console.log(`Navigate to ${category.id} in ${activeTab} environment`);
    if (category.id === 'docs') {
      return navigation.navigate('docs', {
        category,
        environment: activeTab,
        shortId: currentThread?.shortId || 'default',
      });
    }
    if (category.id === 'app-users') {
      return navigation.navigate('app-users', {
        category,
        environment: activeTab,
        threadId: currentThread?.shortId || 'default',
      });
    }
    if (category.id === 'secrets') {
      return navigation.navigate('app-secrets', {
        category,
        environment: activeTab,
        threadId: currentThread?.shortId || 'default',
      });
    }
    if (category.id === 'tests') {
      return navigation.navigate('testrunner', {
        category,
        environment: activeTab,
        threadId: currentThread?.shortId || 'default',
      });
    }

    // navigation.navigate('CategoryDetails', {
    //   category,
    //   environment: activeTab,
    //   threadId: currentThread?.shortId || 'default',
    // });
  };

  const renderCategoryButton = (category) => (
    <TouchableOpacity
      key={category.id}
      className="bg-white dark:bg-gray-800 rounded-lg shadow-md m-2 items-center justify-center w-24 h-24"
      onPress={() => handleCategoryPress(category)}
    >
      <Ionicons
        name={`${category.icon}-outline`}
        size={28}
        color={activeTab === 'production' ? '#3b82f6' : '#8b5cf6'}
        className="mb-2"
      />
      <Text className="text-md font-medium text-gray-800 dark:text-white text-center mt-2">
        {category.name}
      </Text>
    </TouchableOpacity>
  );

  // Animated background position
  const translateX = tabAnimatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, toggleWidth - containerPadding * 2],
  });

  const handleClonePress = async () => {
    Alert.alert(
      'Clone Product',
      'Are you sure you want to clone this product?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clone',
          onPress: async () => {
            try {
              setIsCloning(true);
              await cloneThread(currentThread?.shortId);
              Alert.alert('Success', 'Product cloned successfully!');
            } catch (error) {
              Alert.alert(
                'Error',
                'Failed to clone product. Please try again.'
              );
              console.error('Clone error:', error);
            } finally {
              setIsCloning(false);
            }
          },
          style: 'default',
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <View className="flex-1 bg-white dark:bg-gray-900">
      <View className="flex-row justify-between px-4 pt-4 pb-2 bg-white dark:bg-gray-800 mb-6">
        <View className="justify-between">
          <BIText variant='title'>
            Product
          </BIText>
          <BIText variant="subtitle" color="muted">
            Select environment and category
          </BIText>
        </View>
        <View className="items-center">
          <BIButton
            round
            className="p-2 rounded-full bg-gray-100 dark:bg-gray-700"
            onPress={handleClonePress}
            disabled={isCloning}
          >
            {isCloning ? (
              <ActivityIndicator
                size="small"
                color={activeTab === 'production' ? '#3b82f6' : '#8b5cf6'}
              />
            ) : (
              <Ionicons
                name="copy-outline"
                size={18}
                color={activeTab === 'production' ? '#3b82f6' : '#8b5cf6'}
              />
            )}
          </BIButton>
          <BIText variant="caption">Clone</BIText>
        </View>
      </View>

      {/* Toggle-style Environment Tabs */}
      <View className="mx-4 mb-6">
        <View
          className="flex-row bg-gray-200 dark:bg-gray-800 rounded-full relative"
          style={{
            height: 44,
            padding: containerPadding,
          }}
        >
          {/* Animated highlight */}
          <Animated.View
            className="absolute bg-white dark:bg-gray-700 rounded-full"
            style={{
              width: toggleWidth,
              top: containerPadding,
              bottom: containerPadding,
              left: containerPadding,
              height: 44 - containerPadding * 2,
              transform: [{ translateX: translateX }],
            }}
          />

          {/* Tab Buttons */}
          <TouchableOpacity
            className="flex-1 justify-center items-center z-10"
            onPress={() => setActiveTab('production')}
            activeOpacity={0.7}
            style={{ height: 44 - containerPadding * 2 }}
          >
            <Text
              className={`font-medium ${
                activeTab === 'production'
                  ? 'text-blue-500'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              Production
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="flex-1 justify-center items-center z-10"
            onPress={() => setActiveTab('staging')}
            activeOpacity={0.7}
            style={{ height: 44 - containerPadding * 2 }}
          >
            <Text
              className={`font-medium ${
                activeTab === 'staging'
                  ? 'text-purple-500'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              Staging
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Category Buttons */}
      <ScrollView className="flex-1">
        {/* URL Section */}
        <View className="mx-4 mb-4 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <Text className="text-xs uppercase font-semibold text-gray-500 dark:text-gray-400 mb-1">
            API URL
          </Text>
          <View className="flex-row">
            <View className="flex-1 h-12">
              <Text className="font-mono text-sm text-gray-800 dark:text-gray-200 text-wrap">
                {activeTab === 'production'
                  ? `${process.env.EXPO_PUBLIC_BURNING_IDEA_API_URL}/api/${
                      currentThread?.shortId || 'default'
                    }/sub-api`
                  : `${process.env.EXPO_PUBLIC_BURNING_IDEA_API_URL}/api/${
                      currentThread?.shortId || 'default'
                    }/sub-api`}
              </Text>
            </View>
            <View className="w-16 items-center justify-center">
              <BIButton
                round
                variant="transparent"
                // className="p-2"
                onPress={() => {
                  const url =
                    activeTab === 'production'
                      ? `${process.env.EXPO_PUBLIC_BURNING_IDEA_API_URL}/api/${
                          currentThread?.shortId || 'default'
                        }/sub-api`
                      : `${process.env.EXPO_PUBLIC_BURNING_IDEA_API_URL}/api/${
                          currentThread?.shortId || 'default'
                        }/sub-api`;
                  Clipboard.setStringAsync(url);
                  setApiUrlCopied(true);

                  // Reset after 2 seconds
                  setTimeout(() => {
                    setApiUrlCopied(false);
                  }, 2000);
                }}
              >
                {apiUrlCopied ? (
                  <Text className="text-sm font-medium text-green-500">
                    Copied
                  </Text>
                ) : (
                  <Ionicons
                    name="copy-outline"
                    size={20}
                    color={activeTab === 'production' ? '#3b82f6' : '#8b5cf6'}
                  />
                )}
              </BIButton>
            </View>
          </View>
        </View>
        {/* App Section */}
        <View className="mx-4 mb-4 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <Text className="text-xs uppercase font-semibold text-gray-500 dark:text-gray-400 mb-1">
            Website URL
          </Text>
          <View className="flex-row">
            <View className="flex-1 h-12">
              <Text className="font-mono text-sm text-gray-800 dark:text-gray-200 text-wrap">
                {activeTab === 'production'
                  ? `${process.env.EXPO_PUBLIC_BURNING_IDEA_API_URL}/app/${
                      currentThread?.shortId || 'default'
                    }/login`
                  : `${process.env.EXPO_PUBLIC_BURNING_IDEA_API_URL}/app/${
                      currentThread?.shortId || 'default'
                    }/login`}
              </Text>
            </View>
            <View className="w-16 items-center justify-center">
              <BIButton
                round
                variant="transparent"
                onPress={() => {
                  const url =
                    activeTab === 'production'
                      ? `${process.env.EXPO_PUBLIC_BURNING_IDEA_API_URL}/app/${
                          currentThread?.shortId || 'default'
                        }/login`
                      : `${process.env.EXPO_PUBLIC_BURNING_IDEA_API_URL}/app/${
                          currentThread?.shortId || 'default'
                        }/login`;
                  Clipboard.setStringAsync(url);
                  setWebUrlCopied(true);

                  // Reset after 2 seconds
                  setTimeout(() => {
                    setWebUrlCopied(false);
                  }, 2000);
                }}
              >
                {webUrlCopied ? (
                  <Text className="text-sm font-medium text-green-500">
                    Copied
                  </Text>
                ) : (
                  <Ionicons
                    name="copy-outline"
                    size={20}
                    color={activeTab === 'production' ? '#3b82f6' : '#8b5cf6'}
                  />
                )}
              </BIButton>
            </View>
          </View>
        </View>
        <View className="flex-row flex-wrap justify-center">
          {categories
            .filter((c) => typeof c.env === 'undefined' || c.env === activeTab)
            .map((category) => renderCategoryButton(category))}
        </View>
      </ScrollView>
    </View>
  );
};

export default EndpointsScreen;
