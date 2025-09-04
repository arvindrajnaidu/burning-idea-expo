import React, {useContext, useState} from 'react';
import {
  View,
  Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Apps from './Apps.jsx';

import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {AssistantContext} from '../providers/AssistantProvider.js';
import {IconButton} from 'react-native-paper';
import Ionicons from '@expo/vector-icons/Ionicons.js';

const Chevron = () => <Ionicons name="chevron-back" size={20} color="black" />;
const AddNew = () => (
  <Ionicons name="add-circle-outline" size={32} color="black" />
);

const BuiltAppsScreen = () => {
  const {startNewThread} = useContext(AssistantContext);
  const navigation = useNavigation();
  const [enabled, setEnabled] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      setEnabled(true);
      return () => {
        setEnabled(false);
      };
    }, []),
  );

  return (
    <SafeAreaView className="flex-1">
      {/* <StatusBar barStyle={'dark-content'} /> */}
      <View className="flex-row">
        <View className="flex-1"></View>
        <View className="items-center justify-center">
          <Text className="text-lg">Apps</Text>
        </View>
        <View className="flex-1 justify-end flex-row">
          <IconButton
            icon={AddNew}
            size={20}
            onPress={e => {
              setEnabled(false);
              startNewThread()
                .then(thread => {
                  navigation.navigate('Dev');
                })
                .catch(console.error);
            }}
          />
        </View>
      </View>
      <View className="p-4">
        <Apps enabled={enabled} setEnabled={setEnabled} />
      </View>
      {/* <AppChat /> */}
    </SafeAreaView>
  );
};

export default BuiltAppsScreen;
