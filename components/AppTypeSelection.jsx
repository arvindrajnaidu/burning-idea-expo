import React, {useContext, useState} from 'react';
import {
  View,
  Text,
  StatusBar,
  TouchableOpacity,
  FlatList,
  Pressable,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {AssistantContext} from '@/providers/AssistantProvider.js';
import Ionicons from '@expo/vector-icons/Ionicons.js';
import FontAwesome from '@expo/vector-icons/FontAwesome.js';
import {useUser} from '@/providers/UserProvider.js';
import AppTypeTabs from './AppTypeTabs.jsx';

// Icon components
const BrowserIcon = ({color}) => (
  <Ionicons name="browsers-outline" size={24} color={color || 'black'} />
);
const APIIcon = ({color}) => (
  <Ionicons name="cloud-outline" size={24} color={color || 'black'} />
);
const ChatIcon = ({color}) => (
  <Ionicons name="chatbox-outline" size={24} color={color || 'black'} />
);
const CloseIcon = ({color}) => (
  <Ionicons name="close-outline" size={32} color={color || 'black'} />
);

// Custom Avatar component to replace Paper's Avatar
const FolderAvatar = (props) => (
  <View style={{
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6200ee',
    justifyContent: 'center',
    alignItems: 'center'
  }}>
    <FontAwesome name="folder" size={24} color="white" />
  </View>
);

const GameCard = ({onPress, color}) => (
  <TouchableOpacity className="flex-1 h-48" onPress={onPress}>
    <View className="bg-emerald-200 shadow-sm m-1 flex-1 rounded-xl p-1">
      <View className="flex-row p-2 items-center">
        <BrowserIcon />
        <Text className="text-xl text-ideaText text-center p-2">Website</Text>
      </View>

      <View className="p-2 pt-0">
        <Text className="text-lg text-gray-600">
          A general website that can be used for any purpose.
        </Text>
      </View>
    </View>
  </TouchableOpacity>
);

const FormCard = ({onPress, color}) => (
  <TouchableOpacity className="flex-1 h-48" onPress={onPress}>
    <View className="bg-emerald-200 shadow-sm m-1 flex-1 rounded-xl p-1">
      <View className="flex-row p-2 items-center">
        <APIIcon />
        <Text className="text-xl text-ideaText text-center p-2">REST API</Text>
      </View>
      <View className="p-2 pt-0">
        <Text className="text-lg text-gray-600">
          Design and implement a REST API
        </Text>
      </View>
    </View>
  </TouchableOpacity>
);

const GPT = ({onPress, color, enabled}) => (
  <TouchableOpacity className="flex-1 h-48" onPress={onPress}>
    <View className={`shadow-sm m-1 flex-1 rounded-xl p-1 ${enabled ? 'bg-emerald-200' : 'bg-gray-200 '}`}>
      <View className="flex-row p-2 items-center">
        <ChatIcon />
        <Text className="text-xl text-ideaText text-center p-2">Custom Chat Bot</Text>
      </View>

      <View className="p-2 pt-0">
        <Text className="text-lg text-gray-600">
          {enabled
            ? 'Launch a GPT-4o powered chatbot, with your own custom instructions and User Interface.'
            : 'You need to connect your OpenAI API key in Settings to use this feature.'}
        </Text>
      </View>
    </View>
  </TouchableOpacity>
);

const HeaderBar = () => {
  const navigation = useNavigation();

  return (
    <View className="flex-row mx-4">
      <View className="flex-1"></View>
      <View className="items-center justify-center"></View>
      <View className="flex-1 justify-end flex-row">
        <Pressable
          onPress={() => {
            navigation.goBack();
          }}>
          <CloseIcon />
        </Pressable>
      </View>
    </View>
  );
};

const AppTypeSelectionScreen = () => {
  const {startNewThread, selectedThreads, setCurrentThread} =
    useContext(AssistantContext);
  const {user} = useUser();
  const navigation = useNavigation();
  const [enabled, setEnabled] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      setEnabled(true);
      setCurrentThread(null);
      return () => {
        setEnabled(false);
      };
    }, []),
  );

  return (
    <View className="flex-1 bg-ideaBg">
      <HeaderBar />
      <View className="flex-row h-8 items-center m-2">
        <View className="flex-1 mx-2 items-start justify-center">
          <Text className="text-2xl text-ideaText">What are we building?</Text>
        </View>
      </View>
      <AppTypeTabs onTypeSelected={(type) => {
        startNewThread(type).then(thread => {
          console.log(thread, '<<< thread');
          navigation.replace('(dev)');
        })
        .catch(console.error);  
      }}/>
    </View>
  );
};

export default AppTypeSelectionScreen;