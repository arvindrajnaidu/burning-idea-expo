import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Clipboard,
  FlatList,
  Dimensions,
} from 'react-native';
import { usePRD } from '@/providers/PRDProvider';
import BIText from '@/components/ui/BIText';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Feather } from '@expo/vector-icons';
import { AssistantContext } from '@/providers/AssistantProvider';
import { useFocusEffect } from 'expo-router';

const { width } = Dimensions.get('window');

const PRDViewer = () => {
  const { prdContent, loading, error } = usePRD();
  const [content, setContent] = useState('');
  const { getSalesAndMarketing } = useContext(AssistantContext);
  const [copied, setCopied] = useState(false);
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === 'dark';

  useEffect(() => {
    if (prdContent) {
      setContent(prdContent);
    } else {
      setContent('No PRD content available.');
    }
  }, [prdContent]);

  useFocusEffect(
      React.useCallback(() => {
        getSalesAndMarketing.refetch()
          .then((res) => {
            if (res.error) {
              console.log('Error fetching sales and marketing data:', res.error);
            } else {
              console.log('Sales and marketing data fetched successfully');
            }
          })
          .catch((error) => {
            console.log('Error fetching sales and marketing data:', error);
          });
        return () => {
          // Cleanup function if needed
          // For example, you can reset the state or cancel any ongoing requests
        };
      }, []),
    );

  // On screen focus
  const handleCopy = () => {
    Clipboard.setString(marketingEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color={isDarkMode ? 'white' : 'black'} />
        <Text className="mt-4 text-gray-500">Loading ...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="p-4">
        <Text className="text-red-500 font-bold">Error: {error}</Text>
      </View>
    );
  }

  let salesData = getSalesAndMarketing.data;

  const elevatorPitch = salesData ? salesData.elevatorPitch?.code?.content : '';
  const marketingEmail = salesData ? salesData.marketingEmail?.code?.body : '';
  const productSlides = (salesData ? salesData.pitchDeck?.code?.slides: {}) || {};
  const productSlidesArray = Object.keys(productSlides).map((slide) => {
    return {
      title: productSlides[slide].title,
      content: productSlides[slide].content,
    };
  });

  console.log(content, '<<<');
  return (
    <ScrollView className="flex-1 bg-white dark:bg-gray-900 p-4" mt-2>
      {/* Header */}
      <BIText variant='title' className="mb-2">Sales and Marketing</BIText>
      <Text className="text-gray-600 dark:text-gray-300 mb-6">All you need to pitch your product</Text>

      {/* Initial Idea */}
      <View className="mb-6 border rounded-xl border-gray-200 dark:border-gray-700 p-4">
        <Text className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-1">Initial Idea</Text>
        <Text className="text-gray-700 dark:text-gray-300">{content}</Text>
      </View>

      {/* Elevator Pitch */}
      <View className="mb-6 border rounded-xl border-gray-200 dark:border-gray-700 p-4">
        <Text className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-1">Elevator Pitch</Text>
        <Text className="text-gray-700 dark:text-gray-300">{elevatorPitch}</Text>
      </View>

      {/* Product Slides */}
      <View className="mb-6">
        <Text className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Product Slides</Text>
        <FlatList
          horizontal
          data={productSlidesArray}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <View
              className="bg-violet-100 dark:bg-violet-600 rounded-xl p-4 mr-4"
              style={{ width: width * 0.8 }}
            >
              <Text className="text-xl font-bold text-blue-800 dark:text-blue-200 mb-2">{item.title}</Text>
              <Text className="text-blue-700 dark:text-blue-100 text-lg">{item.content}</Text>
            </View>
          )}
        />
      </View>

      {/* Marketing Email */}
      <View className="mb-6 border rounded-xl border-gray-200 dark:border-gray-700 p-4">
        <Text className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Marketing Email</Text>
        <View className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 relative">
          <Text className="text-gray-800 dark:text-gray-200 whitespace-pre-line">{marketingEmail}</Text>
          <TouchableOpacity
            onPress={handleCopy}
            className="absolute top-2 right-2 p-2"
          >
            <Feather name={copied ? 'check' : 'copy'} size={20} color={copied ? 'green' : 'gray'} />
          </TouchableOpacity>
        </View>
      </View>
      <View className="h-24 w-full"/>
    </ScrollView>
  );
};

export default PRDViewer;