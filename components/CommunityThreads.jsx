import React, {useCallback, useState} from 'react';
import {FlatList, Text, View, ActivityIndicator, Alert, StatusBar, Image} from 'react-native';
import {useCommunity} from '@/providers/CommunityProvider';
import {TouchableOpacity} from 'react-native-gesture-handler';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {formatDistance} from 'date-fns';
import Ionicons from '@expo/vector-icons/Ionicons';
import colors from 'tailwindcss/colors';
import tailwindConfig from '@/tailwind.config';
import { useAssistant } from '@/providers/AssistantProvider';
import BIText from './ui/BIText';

const getColorForThreadType = thread => {
  switch (thread.type) {
    case 'api':
      if (thread.proxyAPI) {
        return 'bg-orange-200';  
      }
      return 'bg-blue-200';
    case 'general':
      return 'bg-green-200';
    case 'gpt':
      return 'bg-pink-200';
    default:
      return 'bg-gray-200';
  }
}; 

const AppIcon = ({type}) => {
  return (
      <Image
        className="w-8 h-8"
        source={require('@/assets/images/BurningIdea.png')}
      />
    );
  switch (type) {
    case 'api':
      return (
        <Ionicons
          name="cloud-outline"
          size={16}
          color={tailwindConfig.theme.extend.colors.ideaText}
        />
      );
    case 'general':
      return (
        <Ionicons
          name="browsers-outline"
          size={16}
          color={tailwindConfig.theme.extend.colors.ideaText}
        />
      );
    case 'gpt':
      return (
        <Ionicons
          name="chatbox-outline"
          size={16}
          color={tailwindConfig.theme.extend.colors.ideaText}
        />
      );
    default:
      return (
        <Ionicons
          name="browsers-outline"
          size={16}
          color={tailwindConfig.theme.extend.colors.ideaText}
        />
      );
  }
};

const ThreadItem = ({
  item,
  onThreadSelected,
}) => {
  const formattedCreatedAt = formatDistance(
    item.createdAt.toDate(),
    new Date(),
    {addSuffix: true},
  );

  return (
    <TouchableOpacity className="flex-1" onPress={() => onThreadSelected(item)}>
        <View className="h-20 mx-2 m-1 flex-row items-center justify-between rounded-lg bg-gray-100 dark:bg-gray-800">
          {/* Left side: icon and name */}
          <View className="flex-row items-center">
            <View
              className={`w-8 h-8 rounded-3xl items-center justify-center mx-2`}
            >
              <AppIcon type={item.type} />
            </View>
            <View>
              <BIText variant="title">{item.name}</BIText>
              <BIText variant="subtitle">{formattedCreatedAt}</BIText>
            </View>
          </View>

          {/* Right side: status and time */}
          <View className="items-end p-2">
            <View className="items-center">
              {/* <View
                className={`w-2 h-2 rounded-full bg-green-500 mr-1`}
              /> */}
              <BIText className="text-xs">
                10
              </BIText>
              <BIText variant="muted" className="text-xs">
                Forks
              </BIText>
            </View>
          </View>
        </View>
      </TouchableOpacity>
  );
};

const Threads = () => {
  const navigation = useNavigation();
  const {topThreads: threads, refreshThreads} = useCommunity();
  const { cloneCommunityThread } = useAssistant();
  const [refreshing, setRefreshing] = useState(false);

  const handleThreadPress = (thread) => {
    Alert.alert(
      'Clone Idea',
      'Would you like to clone this idea to your workspace?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clone',
          onPress: async () => {
            try {
              await cloneCommunityThread(thread.id);
              Alert.alert('Success', 'Idea cloned successfully!');
              navigation.navigate('threads');
            } catch (error) {
              Alert.alert('Error', 'Failed to clone thread. Please try again.');
            }
          },
        },
      ],
    );
  };

  // useFocusEffect(
  //   useCallback(() => {
  //     return () => {
  //       console.log('Screen is unfocused');
  //     };
  //   }, [])
  // );

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshThreads();
    setRefreshing(false);
  };

  const renderItem = ({item}) => {
    return (
      <ThreadItem
        item={item}
        onThreadSelected={handleThreadPress}
      />
    );
  };

  if (!threads) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color={colors.blue[500]} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white dark:bg-gray-900">
      <View className="px-4 py-3 border-b border-gray-200">
        <View className="flex-row items-center">
          <Ionicons name="layers-outline" size={24} color={colors.blue[500]} />
          <BIText variant="hero" color="primary" className='mx-1'>Community Ideas</BIText>
        </View>
        <BIText variant="subtitle" color="muted" className="mt-1">Discover and clone popular ideas</BIText>
      </View>
      
      {/* Content */}
      <FlatList
        data={threads}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={onRefresh}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={{paddingHorizontal: 0, paddingBottom: 20, paddingTop: 8}}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-8">
            <Text className="text-gray-500">No threads available</Text>
          </View>
        }
      />
    </View>
  );
};

export default Threads;