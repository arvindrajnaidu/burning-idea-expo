import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Clipboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

const { height } = Dimensions.get('window');

const CategoryDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { category, environment, threadId } = route.params;
  const [copied, setCopied] = useState(false);

  const closeModal = () => {
    navigation.goBack();
  };

  const handleCopyURL = () => {
    const url = `https://www.burningidea.com/api/${threadId}/sub-api/${category.id}`;
    Clipboard.setString(url);
    setCopied(true);
    
    // Reset after 2 seconds
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <View className="flex-1 justify-end">
      {/* Modal Content */}
      <View className="bg-white dark:bg-gray-900 rounded-t-3xl"
            style={{ 
              minHeight: height * 0.5, 
              maxHeight: height * 0.85
            }}>
        {/* Handle bar */}
        <View className="w-10 h-1 bg-gray-200 dark:bg-gray-700 rounded-full self-center mt-3 mb-2" />

        {/* Modal header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-100 dark:border-gray-800">
          <View className="flex-row items-center">
            <Ionicons
              name={`${category.icon}-outline`}
              size={24}
              color={environment === 'production' ? '#3b82f6' : '#8b5cf6'}
              className="mr-3"
            />
            <Text className="text-xl font-semibold text-gray-900 dark:text-white">
              {category.name}
            </Text>
          </View>
          <TouchableOpacity onPress={closeModal}>
            <Ionicons name="close" size={24} color="#6b7280" />
          </TouchableOpacity>
        </View>

        {/* Modal content */}
        <ScrollView className="px-4 py-2">
          <Text className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Environment: <Text className="font-semibold text-gray-800 dark:text-gray-300">{environment}</Text>
          </Text>
          
          <View className="mt-2">
            <Text className="text-base font-semibold text-gray-900 dark:text-white mb-3">
              Available Actions
            </Text>
            
            <TouchableOpacity className="flex-row items-center py-3 border-b border-gray-100 dark:border-gray-800">
              <Ionicons name="list-outline" size={20} color="#4b5563" className="mr-3" />
              <Text className="text-base text-gray-700 dark:text-gray-300">
                View All {category.name}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity className="flex-row items-center py-3 border-b border-gray-100 dark:border-gray-800">
              <Ionicons name="add-outline" size={20} color="#4b5563" className="mr-3" />
              <Text className="text-base text-gray-700 dark:text-gray-300">
                Create New {category.name.slice(0, -1)}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity className="flex-row items-center py-3 border-b border-gray-100 dark:border-gray-800">
              <Ionicons name="search-outline" size={20} color="#4b5563" className="mr-3" />
              <Text className="text-base text-gray-700 dark:text-gray-300">
                Search {category.name}
              </Text>
            </TouchableOpacity>
            
            <Text className="text-base font-semibold text-gray-900 dark:text-white mt-6 mb-3">
              Related Information
            </Text>
            
            <Text className="text-sm text-gray-600 dark:text-gray-400 leading-5 mb-4">
              This section provides access to all {category.name.toLowerCase()} 
              in the {environment} environment. You can view, create, or search for {category.name.toLowerCase()}.
            </Text>
            
            <Text className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              API Endpoint: <Text className="font-mono text-gray-900 dark:text-gray-300">/api/{category.id}</Text>
            </Text>
            
            <View className="mt-6 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <Text className="text-xs uppercase font-semibold text-gray-500 dark:text-gray-400 mb-1">
                Full API URL
              </Text>
              <View className="flex-row items-center"> 
                <Text className="flex-1 font-mono text-sm text-gray-800 dark:text-gray-200">
                  {`https://www.burningidea.com/api/${threadId}/sub-api/${category.id}`}
                </Text>
                <TouchableOpacity
                  className="ml-2 p-2"
                  onPress={handleCopyURL}>
                  {copied ? (
                    <Text className="text-sm font-medium text-green-500">Copied</Text>
                  ) : (
                    <Ionicons name="copy-outline" size={20} color="#6b7280" />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

export default CategoryDetailsScreen;