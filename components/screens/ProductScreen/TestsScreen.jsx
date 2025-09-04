import React, {useEffect, useState} from 'react';
import {View, Text, Pressable} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {ScrollView, TouchableOpacity} from 'react-native-gesture-handler';
import {useAssistant} from '@/providers/AssistantProvider';
import {ActivityIndicator} from 'react-native';
import BIText from '@/components/ui/BIText';

const ResultsView = ({results}) => {
  return (
    <View className="flex-1 w-full">
      <View className="m-2 p-4 bg-white dark:bg-gray-800 rounded-md shadow-sm">
        <BIText variant='title' className="my-2">Passing Tests</BIText>
        {results.successes.map((test, index) => (
          <BIText
            key={`pass-${index}`}
            className="flex-1 text-md p-2">
            {test.name}
          </BIText>
        ))}
        {results.successes.length < 1 && (
          <Text className="text-center flex-1 text-md p-2">
            No passing tests
          </Text>
        )}
      </View>
      <View className="m-2 p-4 bg-white dark:bg-gray-800 rounded-md shadow-sm">
        <BIText variant='title' className="my-2">Failing Tests</BIText>
        {results.failures.map((test, index) => (
          <View key={`fail-${index}`} className="mb-3">
            <BIText color='secondary' variant="caption" className="flex-1 text-md p-2">
              {test.name}
            </BIText>
            {test.error && (
              <BIText color='secondary'  className="text-sm px-2 pl-6">
                {test.error}
              </BIText>
            )}
          </View>
        ))}
        {results.failures.length < 1 && (
          <BIText className="text-center flex-1 text-md p-2">
            No failing tests
          </BIText>
        )}
      </View>
    </View>
  );
};

export default function TestsScreen() {
  const navigation = useNavigation();
  const {runTestsAndGetResults} = useAssistant();
  const {data, isFetching, refetch, reset} = runTestsAndGetResults;

  const route = useRoute();
  const {category, environment, threadId} = route.params;

  // Calculate total successes and failures
  const getTotalCounts = () => {
    if (!data) return { totalPassed: 0, totalFailed: 0 };
    
    return data.reduce((acc, result) => {
      return {
        totalPassed: acc.totalPassed + result.passed,
        totalFailed: acc.totalFailed + result.failed
      };
    }, { totalPassed: 0, totalFailed: 0 });
  };

  const { totalPassed, totalFailed } = getTotalCounts();

  const closeModal = () => {
    navigation.goBack();
  };
  
  useEffect(() => {
    console.log('Running tests...');
    refetch();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', e => {
      if (isFetching) {
        e.preventDefault();
        reset();
      }
    });

    return unsubscribe;
  }, [navigation, isFetching]);

  return (
    <View className="flex-1 bg-white dark:bg-gray-900">
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
        <View className="flex-row items-center">
          <Text className="text-lg mx-2 font-semibold text-gray-900 dark:text-white">
            {'Tests'}
          </Text>
        </View>

        <TouchableOpacity className="p-1" onPress={closeModal}>
          <Ionicons name="close" size={24} color="#6b7280" />
        </TouchableOpacity>
      </View>

      {/* Environment indicator */}
      <View className="px-4 py-2 bg-gray-50 dark:bg-gray-800 border-b border-gray-100 dark:border-gray-800">
        <Text className="text-sm text-gray-500 dark:text-gray-400">
          Environment:{' '}
          <Text className="font-semibold text-gray-800 dark:text-gray-300">
            {environment}
          </Text>
        </Text>
      </View>
      
      {/* Total Results Header */}
      {data && data.length > 0 && (
        <View className="px-4 py-3 bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <View className="flex-row justify-center items-center">
            <View className="flex-row items-center mx-3">
              <View className="w-3 h-3 rounded-full bg-green-500 mr-2" />
              <Text className="text-gray-800 dark:text-gray-200 font-medium">
                {totalPassed} Passed
              </Text>
            </View>
            <View className="flex-row items-center mx-3">
              <View className="w-3 h-3 rounded-full bg-red-500 mr-2" />
              <Text className="text-gray-800 dark:text-gray-200 font-medium">
                {totalFailed} Failed
              </Text>
            </View>
          </View>
        </View>
      )}
      
      <ScrollView className="flex-1 w-full">
        {isFetching && (
          <View className="p-4 px-6 bg-blue-300 rounded-xl mx-auto my-8">
            <Text>Running tests ...</Text>
          </View>
        )}
        {!isFetching && data && data.map((result, index) => (
          <ResultsView
            key={`result-${index}`}
            results={result}
          />
        ))}
      </ScrollView>
    </View>
  );
}