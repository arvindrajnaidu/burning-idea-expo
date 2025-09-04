import React from 'react';
import {View, Text, Pressable} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import DBBrowser from './DBBrowser';
import {useAssistant} from '../providers/AssistantProvider';
import { useUser } from '../providers/UserProvider';

const CloseButton = ({color}) => (
  <Ionicons name="close-outline" size={24} color={color} />
);

export default function VendorAPIScreen() {
  const navigation = useNavigation();
  const {currentThread} = useAssistant();
  const {user} = useUser();
  const currentDataCollectionPath = `/users/${user.uid}/threads/${currentThread.id}/data-${currentThread.shortId}`;
  return (
    <SafeAreaView className="flex-1">
      <View contentContainerStyle={{flexGrow: 1}} className="p-5">
        <View className="flex-row h-8 mx-2 items-center mx-2">
          <View className="flex-1 items-center justify-center">
            <Text className="text-2xl text-ideaText"></Text>
          </View>
          <View className="flex-2 items-center justify-center">
            <Text className="text-2xl text-ideaText">Database</Text>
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
      </View>
      <DBBrowser initialCollection={currentDataCollectionPath} />
    </SafeAreaView>
  );
}
