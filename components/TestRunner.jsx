import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  Pressable,
  TextInput,
  Button,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {FlatList, ScrollView} from 'react-native-gesture-handler';
import {useUser} from '../providers/UserProvider';
import {useAssistant} from '../providers/AssistantProvider';
import colors from 'tailwindcss/colors';
import {QAProvider, useQA} from '../providers/QAProvider';
import {set} from 'date-fns';
import {useQueryClient} from '@tanstack/react-query';
import BIText from './ui/BIText';

const CloseButton = ({color}) => (
  <Ionicons name="close-outline" size={24} color={color} />
);

// Custom Card component to replace React Native Paper Card
const CustomCard = ({children, className = '', style = {}}) => (
  <View 
    className={`bg-white rounded-lg shadow p-3 ${className}`}
    style={{
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.2,
      shadowRadius: 1.41,
      elevation: 2,
      ...style
    }}>
    {children}
  </View>
);

// Custom CardContent component to replace React Native Paper Card.Content
const CardContent = ({children, className = '', style = {}}) => (
  <View className={`p-2 ${className}`} style={style}>
    {children}
  </View>
);

const ResultsView = ({results}) => {
  return (
    <ScrollView className="flex-1">
      <View className="flex-row w-full justify-between mt-10">
        <CustomCard className="flex-1 m-2">
          <CardContent>
            <Text className="text-center">Passed</Text>
            <Text className="text-green-600 flex-1 text-center text-3xl">
              {results.passed}
            </Text>
          </CardContent>
        </CustomCard>
        <CustomCard className="flex-1 m-2">
          <CardContent>
            <Text className="text-center">Failed</Text>
            <Text className="text-red-600 flex-1 text-center text-3xl">
              {results.failed}
            </Text>
          </CardContent>
        </CustomCard>
      </View>
      <CustomCard className="flex-row m-2">
        <CardContent className={'w-full'}>
          <BIText className="my-2">Passing Tests</BIText>
          {results.successes.map((test, index) => (
            <Text
              key={`pass-${index}`}
              className="text-ideaText flex-1 text-md p-2">
              {test.name}
            </Text>
          ))}
          {results.successes.length < 1 && (
            <Text className="text-ideaText text-center flex-1 text-md p-2">
              No passing tests
            </Text>
          )}
        </CardContent>
      </CustomCard>
      <CustomCard className="flex-row m-2">
        <CardContent className={'w-full'}>
          <Text className="text-lg my-2">Failing Tests</Text>
          {results.failures.map((test, index) => (
            <Text
              key={`fail-${index}`}
              className="text-ideaText flex-1 text-md p-2">
              {test.name}
            </Text>
          ))}
          {results.failures.length < 1 && (
            <Text className="text-ideaText text-center flex-1 text-md p-2">
              No failing tests
            </Text>
          )}
        </CardContent>
      </CustomCard>
    </ScrollView>
  );
};

export default function TestRunnerScreen() {
  const navigation = useNavigation();
  const {runTestsAndGetResults} = useAssistant();
  const {data, isFetching, refetch, reset} = runTestsAndGetResults;

  //   useEffect(() => {
  //     refetch({ reset: true });
  //     setIsMounted(true);
  //   }, []);

  return (
    <SafeAreaView className="flex-1">
      <View contentContainerStyle={{flexGrow: 1}} className="p-5 flex-1">
        <View className="flex-row h-8 mx-2 items-center mx-2">
          <View className="flex-1 items-center justify-center">
            <Text className="text-2xl text-ideaText"></Text>
          </View>
          <View className="flex-2 items-center justify-center">
            <Text className="text-2xl text-ideaText">API Tests</Text>
          </View>
          <View className="flex-1 items-end justify-center">
            <Pressable
              onPress={() => {
                navigation.goBack();
              }}>
              <CloseButton color="black" />
            </Pressable>
          </View>
        </View>
        <View className="flex-1 items-center justify-center">
          {isFetching && (
            <View className="p-4 px-6 bg-blue-300 rounded-xl">
              <Text>Running tests ...</Text>
            </View>
          )}
          {!isFetching && data && <ResultsView results={data} />}
        </View>
        <Pressable
          onPress={() => {
            console.log('Running tests handler...');
            refetch({reset: true}).then(console.log).catch((error) => console.log('Error refetching:', error));
          }}
          className={`p-1 px-2 mx-2 rounded-3xl bg-buttonSuccessBg justify-center items-center active:opacity-70`}>
          {(isFetching && <ActivityIndicator size="large" color="white" />) || (
            <Text className="text-ideaTextLight text-lg m-1 mx-4">
              Run Tests
            </Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}