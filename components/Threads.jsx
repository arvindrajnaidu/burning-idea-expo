import React, { useCallback, useContext, useState } from 'react';
import {
  FlatList,
  Image,
  Text,
  View,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { AssistantContext } from '@/providers/AssistantProvider';
import {
  TouchableOpacity,
  Swipeable,
  Pressable,
} from 'react-native-gesture-handler';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { formatDistance } from 'date-fns';
import Ionicons from '@expo/vector-icons/Ionicons';
import colors from 'tailwindcss/colors';
import tailwindConfig from '@/tailwind.config';
import BIText from './ui/BIText';
import BIButton from './ui/BIButton';

const Trash = () => (
  <Ionicons name="trash-outline" size={24} color={colors.red['500']} />
);

const getColorForThreadType = (thread) => {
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

const AppIcon = ({ type }) => {
  return (
    <Image
      className="w-8 h-8"
      source={require('@/assets/images/BurningIdea.png')}
    />
  );
  // switch (type) {
  //   case 'api':
  //     return (
  //       <Ionicons
  //         name="cloud-outline"
  //         size={16}
  //         color={tailwindConfig.theme.extend.colors.ideaText}
  //       />
  //     );
  //   case 'general':
  //     return (
  //       <Ionicons
  //         name="browsers-outline"
  //         size={16}
  //         color={tailwindConfig.theme.extend.colors.ideaText}
  //       />
  //     );
  //   case 'gpt':
  //     return (
  //       <Ionicons
  //         name="chatbox-outline"
  //         size={16}
  //         color={tailwindConfig.theme.extend.colors.ideaText}
  //       />
  //     );
  //   default:
  //     return (
  //       <Ionicons
  //         name="browsers-outline"
  //         size={16}
  //         color={tailwindConfig.theme.extend.colors.ideaText}
  //       />
  //     );
  // }
};

function getStatusLabel(status) {
  console.log('Status:', status);
  switch (status) {
    case 'COMPLETED':
      return 'RELEASED';
    case 'PAUSED':
      return 'PAUSED';
    default:
      return 'IN PROGRESS';
  }
}

const SwipeableItem = ({
  item,
  onDelete,
  goToDetails,
  isSelected,
  onThreadSelected,
  goToDev,
}) => {
  const formattedCreatedAt = formatDistance(
    item.createdAt.toDate(),
    new Date(),
    { addSuffix: true }
  );

  const renderRightActions = (progress, dragX) => {
    return (
      <TouchableOpacity onPress={() => onDelete(item.id)}>
        <View className="h-16 m-1 rounded-lg p-4 justify-center items-center">
          <Trash />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Swipeable renderRightActions={renderRightActions}>
      <TouchableOpacity className="flex-1" onPress={goToDev}>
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
            <View className="flex-row items-center">
              <View
                className={`w-2 h-2 rounded-full ${
                  item.status === 'COMPLETED' ? 'bg-green-500' : 'bg-yellow-500'
                } mr-1`}
              />
              <Text className="text-xs text-ideaSubText">
                {getStatusLabel(item.status)}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Swipeable>
  );
};

const Threads = () => {
  const {
    threads,
    selectedThreads,
    setCurrentThread,
    setSelectedThreads,
    deleteThread,
    refreshThreads,
  } = useContext(AssistantContext);

  const navigation = useNavigation();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      // console.log('Screen is focused');
      // Refresh the threads
      refreshThreads();
      // return () => {
      //   console.log('Screen is unfocused');
      // };
    }, [])
  );

  const filteredThreads = threads?.filter((thread) => {
    const matchesSearch = thread.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || thread.type === selectedType;
    return matchesSearch && matchesType;
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshThreads();
    setRefreshing(false);
  };

  const handleLaunchNewIdea = () => {
    // navigation.navigate('app-type-select');
    navigation.navigate('brainstorm');
  };

  const renderItem = ({ item }) => {
    return (
      <SwipeableItem
        item={item}
        isSelected={selectedThreads.includes(item.id)}
        goToDev={() => {
          if (item.type === 'api' && item.proxyAPI) {
            alert('This is a Third Party API. You cannot edit it.');
            return;
          }
          setCurrentThread(item);
          navigation.navigate('(dev)');
        }}
        onThreadSelected={(thread) => {
          if (selectedThreads.includes(thread.id)) {
            setSelectedThreads(selectedThreads.filter((t) => t !== thread.id));
            return;
          }
          setSelectedThreads([...selectedThreads, thread.id]);
        }}
        goToDetails={() => {
          setCurrentThread(item);
          navigation.navigate('ThreadDetails');
        }}
        onDelete={() => {
          deleteThread(item.id);
        }}
      />
    );
  };

  if (!threads) {
    return (
      <View className="flex-1 items-center justify-center bg-white dark:bg-gray-900">
        <ActivityIndicator size="large" color={colors.blue[500]} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white dark:bg-gray-900">
      <View className="px-4 py-3  flex-row items-center justify-between">
        <View>
          <View className="flex-row items-center">
            <Ionicons
              name="layers-outline"
              size={24}
              color={colors.blue[500]}
            />
            <BIText variant="hero" color="primary" className="mx-1">
              Your Ideas
            </BIText>
          </View>
          <BIText variant="subtitle" color="muted" className="mt-1">
            Tap on any one of them to see details
          </BIText>
        </View>
        <BIButton
          round
          variant="primary"
          className="mx-2"
          onPress={handleLaunchNewIdea}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </BIButton>
      </View>
      {/* <View>
        <View className="flex-row items-center m-2 justify-end">
          <BIButton
            round
            variant="primary"
            className="mx-2"
            onPress={handleLaunchNewIdea}
          >
            <Ionicons name="add" size={24} color="#FFFFFF" />
          </BIButton>
        </View>
      </View> */}

      {threads.length === 0 ? (
        <View className="flex-1 p-4 m-2 items-center justify-center">
          <View className="items-center">
            <Image
              className="w-24 h-24 mb-6"
              source={require('@/assets/images/BurningIdea.png')}
            />
            <View className="bg-ideaBgLight rounded-xl w-full">
              <BIText variant="title" className="text-center mb-4">
                Launch your first idea
              </BIText>
            </View>
            <BIText variant="subtitle" className="text-center">
              Tap the + button to get started
            </BIText>
          </View>
        </View>
      ) : (
        <FlatList
          data={filteredThreads}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={onRefresh}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
};

export default Threads;
