import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

const DocsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { category, environment, shortId } = route.params;
  const [isLoading, setIsLoading] = useState(true);

  // Construct the URL for the webview
  const webviewUrl = `${process.env.EXPO_PUBLIC_BURNING_IDEA_API_URL}/api/${shortId}/sub-api/api-docs`;

  console.log(webviewUrl);

  const goBack = () => {
    navigation.goBack();
  };

  return (
    <View className="flex-1 bg-white dark:bg-gray-900">
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
        <View className="flex-row items-center">
          <Ionicons
            name={`${category.icon}-outline`}
            size={24}
            color={environment === 'production' ? '#3b82f6' : '#8b5cf6'}
            className="mr-2"
          />
          <Text className="text-lg mx-2 font-semibold text-gray-900 dark:text-white">
            {category.name}
          </Text>
        </View>
        
        <TouchableOpacity className="p-1" onPress={goBack}>
          <Ionicons name="close" size={24} color="#6b7280" />
        </TouchableOpacity>
      </View>
      
      {/* Environment indicator */}
      <View className="px-4 py-2 bg-gray-50 dark:bg-gray-800 border-b border-gray-100 dark:border-gray-800">
        <Text className="text-sm text-gray-500 dark:text-gray-400">
          Environment: <Text className="font-semibold text-gray-800 dark:text-gray-300">{environment}</Text>
        </Text>
      </View>
      
      {/* WebView */}
      <View className="flex-1">
        {isLoading && (
          <View className="absolute inset-0 flex items-center justify-center z-10">
            <ActivityIndicator size="large" color={environment === 'production' ? '#3b82f6' : '#8b5cf6'} />
          </View>
        )}
        
        <WebView
          source={{ uri: webviewUrl }}
          onLoadStart={() => setIsLoading(true)}
          onLoadEnd={() => setIsLoading(false)}
          className="flex-1"
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          scalesPageToFit={true}
        />
      </View>
    </View>
  );
};

export default DocsScreen;