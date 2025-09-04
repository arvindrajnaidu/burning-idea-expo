import React, {useContext, useState} from 'react';
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Threads from './Threads.jsx';

import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {AssistantContext} from '../providers/AssistantProvider.js';
import Ionicons from '@expo/vector-icons/Ionicons.js';

const Person = ({color}) => (
  <Ionicons name="person-outline" size={24} color={color} />
);

const NewChat = ({color}) => (
  <Ionicons name="chatbubble-outline" size={24} color={color} />
);

const NewAPI = ({color}) => (
  <Ionicons name="cloud-outline" size={24} color={color} />
);

const NewApp = ({color}) => (
  <Ionicons name="browsers-outline" size={24} color={color} />
);

const ConversationsScreen = () => {
  const {startNewThread, setCurrentThread, threads} =
    useContext(AssistantContext);
  const navigation = useNavigation();
  const [enabled, setEnabled] = useState(true);
  // const tailwind = useTailwind();

  useFocusEffect(
    React.useCallback(() => {
      setEnabled(true);
      setCurrentThread(null);
      return () => {
        setEnabled(false);
      };
    }, []),
  );

  if (!threads) {
    return (
      <SafeAreaView className="flex-1 bg-ideaBg">
        <View className="flex-1 w-full items-center justify-center">
          <ActivityIndicator animating={true} color={'gray'} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1">
      {/* <View className="flex-row h-8 items-center m-2">
        <View className="flex-1 w-full items-center justify-center">
          <Text className="text-2xl text-ideaText"></Text>
        </View>
        <View className="flex-1 w-full items-center justify-center">
          <Text className="text-2xl text-ideaText">Your Ideas</Text>
        </View>
        <View className="flex-1 w-full items-end mx-2 justify-center">
          <Pressable
            className="p-1 active:opacity-70"
            onPress={() => {
              navigation.navigate('Profile');
            }}>
            <Person color="black" />
          </Pressable>
        </View>
      </View> */}
      <View className="flex-1 mx-2">
        <Threads />
        <View className="flex-row w-full justify-center p-4">
          <Pressable
            className={`flex-row items-center justify-center px-6 py-3 rounded-full bg-blue-500 shadow-lg active:opacity-70`}
            onPress={() => {
              if (!enabled) {
                return;
              }
              navigation.navigate('AppTypeSelect');
            }}>
            <Ionicons name="add-circle-outline" size={24} color="white" />
            <Text className="text-ideaTextLight text-lg font-medium ml-2">Launch New Idea</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default ConversationsScreen;
