import React from 'react';
import {StyleSheet, View, Text, Pressable} from 'react-native';
import PagerView from 'react-native-pager-view';
import PageIndicator from './PageIndicator';
import Ionicons from '@expo/vector-icons/Ionicons.js';
import {useNavigation} from '@react-navigation/native';

const BrowserIcon = ({color}) => (
  <Ionicons name="browsers-outline" size={24} color={color} />
);

const APIIcon = ({color}) => (
  <Ionicons name="cloud-outline" size={24} color={color} />
);

const SwipeLeftIcon = ({color}) => (
    <Ionicons name="chevron-forward-outline" size={24} color={color} />
);

const SwipeRightIcon = ({color}) => (
    <Ionicons name="chevron-back-outline" size={24} color={color} />
);
// const FormIcon = ({color}) => (
//   <Ionicons name="browsers-outline" size={24} color={color} />
// );
const ChatIcon = ({color}) => (
  <Ionicons name="chatbox-outline" size={24} color={color} />
);

const getColorForThreadType = type => {
  switch (type) {
    case 'api':
      return 'bg-blue-200';
    case 'general':
      return 'bg-green-200';
    case 'gpt':
      return 'bg-pink-200';
    default:
      return 'bg-gray-200';
  }
};

// Screen Components
const Backend = ({onSelected}) => (
  <View className={`flex-1 m-4 items-center rounded-xl ${getColorForThreadType('api')} shadow-lg`}>
    <View className={`p-6 w-full flex-row items-center justify-between`}>
      <View className="flex-row items-center">
        <APIIcon />
        <Text className="mx-2 text-2xl font-bold">Backend</Text>
      </View>
      <View className="bg-blue-100 px-3 py-1 rounded-full">
        <Text className="text-blue-800 font-medium">Recommended</Text>
      </View>
    </View>
    <View className="flex-1 p-4">
      <Text className="text-lg p-2 text-gray-700">
        A Backend is your App's Brain that runs securely in the Cloud. It can save your user information 
        or app data. Your apps and chats can use this Backend to power a Frontend (User Interface).
      </Text>
      <View className="mt-4 p-2 bg-white rounded-lg">
        <Text className="text-blue-600 font-medium">What you'll get:</Text>
        <View className="mt-2 space-y-2">
          <Text className="text-gray-700">• A secure API with database access</Text>
          <Text className="text-gray-700">• User authentication system</Text>
          <Text className="text-gray-700">• Cloud deployment ready</Text>
        </View>
      </View>
    </View>
    <View className="mb-10 flex-row items-center justify-center space-x-2">
      <View className="flex-row items-center bg-white/50 px-4 py-2 rounded-full">
        <SwipeLeftIcon color="gray" />
        <Text className="mx-2 text-sm text-gray-600 font-medium">Swipe for more options</Text>
      </View>
    </View>
    <Pressable
      className={`mb-12 w-1/2 shadow-md bg-blue-600 p-1 rounded-3xl p-2 active:opacity-70`}
      onPress={() => {
        onSelected('api');
      }}>
      <Text className="text-lg text-white mx-4 text-center font-medium">
        Build a Backend
      </Text>
    </Pressable>
  </View>
);

const Frontend = ({onSelected}) => (
  <View className={`flex-1 m-4 items-center rounded-xl ${getColorForThreadType('general')} shadow-lg`}>
    <View className={`p-6 w-full flex-row items-center`}>
      <View className="flex-row items-center">
        <BrowserIcon />
        <Text className="mx-2 text-2xl font-bold">Frontend</Text>
      </View>
    </View>
    <View className="flex-1 p-4">
      <Text className="text-lg p-2 text-gray-700">
        A Frontend is your App's user experience, it is what your user interacts
        with on the screen. The fun stuff! You can make this interact with a Backend you have
        already built. Build forms, games, user interfaces, websites, shopping carts
        .. go crazy!
      </Text>
      <View className="mt-4 p-2 bg-white rounded-lg">
        <Text className="text-green-600 font-medium">What you'll get:</Text>
        <View className="mt-2 space-y-2">
          <Text className="text-gray-700">• Modern, responsive UI components</Text>
          <Text className="text-gray-700">• Interactive user experience</Text>
          <Text className="text-gray-700">• Cloud deployment ready</Text>
        </View>
      </View>
    </View>
    <View className="mb-10 flex-row items-center justify-center space-x-2">
      <View className="flex-row items-center bg-white/50 px-4 py-2 rounded-full">
        <SwipeLeftIcon color="gray" />
        <Text className="mx-2 text-sm text-gray-600 font-medium">Swipe for more options</Text>
      </View>
    </View>
    <Pressable
      className={`mb-12 w-1/2 shadow-md bg-green-600 p-1 rounded-3xl p-2 active:opacity-70`}
      onPress={() => {
        onSelected('general');
      }}>
      <Text className="text-lg text-white mx-4 text-center font-medium">
        Build a Frontend
      </Text>
    </Pressable>
  </View>
);

const GPT = ({onSelected}) => (
  <View className={`flex-1 m-4 items-center rounded-xl ${getColorForThreadType('gpt')} shadow-lg`}>
    <View className={`p-6 w-full flex-row items-center`}>
      <View className="flex-row items-center">
        <ChatIcon />
        <Text className="mx-2 text-2xl font-bold">Chat</Text>
      </View>
    </View>
    <View className="flex-1 p-4">
      <Text className="text-lg p-2 text-gray-700">
        A Chatbot is a conversational AI that can interact with your users. 
        It has access to all the Backends you have built. Customize the responses and the
        look and feel of the Chatbot. Make it behave like customer support agent, a superhero or just about anything.
      </Text>
      <View className="mt-4 p-2 bg-white rounded-lg">
        <Text className="text-pink-600 font-medium">What you'll get:</Text>
        <View className="mt-2 space-y-2">
          <Text className="text-gray-700">• Customizable AI personality</Text>
          <Text className="text-gray-700">• Integration with your APIs</Text>
          <Text className="text-gray-700">• Shareable chat interface</Text>
        </View>
      </View>
    </View>
    <View className="mb-10 flex-row items-center justify-center space-x-2">
      <View className="flex-row items-center bg-white/50 px-4 py-2 rounded-full">
        <SwipeRightIcon color="gray" />
        <Text className="mx-2 text-sm text-gray-600 font-medium">Swipe to go back</Text>
      </View>
    </View>
    <Pressable
      className={`mb-12 w-1/2 shadow-md bg-pink-600 p-1 rounded-3xl p-2 active:opacity-70`}
      onPress={() => {
        onSelected('gpt');
      }}>
      <Text className="text-lg text-white mx-4 text-center font-medium">
        Build a Chatbot
      </Text>
    </Pressable>
  </View>
);

const MyPager = ({onTypeSelected}) => {
  const [scrollPosition, setScrollPosition] = React.useState(0);
  const navigation = useNavigation();

  return (
    <View className="flex-1">
      <PagerView
        style={styles.pagerView}
        initialPage={0}
        onPageScroll={event => {
          setScrollPosition(event.nativeEvent.position);
        }}>
        <View key="1">
          <Backend
            onSelected={() => {
              onTypeSelected('api');
            }}
          />
        </View>
        <View key="2">
          <Frontend
            onSelected={() => {
              onTypeSelected('general');
            }}
          />
        </View>
        <View key="3">
          <GPT
            onSelected={() => {
              onTypeSelected('gpt');
            }}
          />
        </View>
      </PagerView>
      <PageIndicator
        totalPages={3}
        scrollPosition={scrollPosition}
        dotSize={10}
        spacing={10}
        activeColor="#3B82F6"
        inactiveColor="#D1D5DB"
        // className="h-12"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  pagerView: {
    flex: 1,
  },
});

export default MyPager;
