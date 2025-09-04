import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  ActivityIndicator,
  Pressable,
  TouchableHighlight,
  TouchableNativeFeedback,
  Animated,
} from 'react-native';
import { useTickets } from '@/providers/TicketsProvider';
import { useNavigation } from '@react-navigation/native';
import { AssistantContext } from '@/providers/AssistantProvider';
import BIText from '@/components/ui/BIText';
import { useColorScheme } from '@/hooks/useColorScheme';
import BIButton from '@/components/ui/BIButton';

// Improved TaskItem component with fixed height and truncated text
const TaskItem = ({ task, isAnimated = false }) => {
  const navigation = useNavigation();
  const progressAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isAnimated) {
      // Reset animation value to 0
      progressAnimation.setValue(0);

      // Create a looping animation
      Animated.loop(
        Animated.sequence([
          // Animate from 0 to completion percentage
          Animated.timing(progressAnimation, {
            toValue: task.completionPercentage / 100,
            duration: 1500,
            useNativeDriver: false,
          }),
          // Animate back to 0
          Animated.timing(progressAnimation, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: false,
          }),
        ])
      ).start();
    } else {
      // Stop any running animations
      progressAnimation.stopAnimation();
      // If not animated, just set the value directly
      progressAnimation.setValue(task.completionPercentage / 100);
    }

    // Clean up animation when component unmounts or prop changes
    return () => progressAnimation.stopAnimation();
  }, [task.completionPercentage, isAnimated]);

  // Get the color based on completion percentage
  const getProgressColor = (percentage) => {
    if (percentage === 100) return 'bg-green-500';
    if (percentage > 70) return 'bg-blue-500';
    if (percentage > 30) return 'bg-orange-500';
    return 'bg-red-500';
  };

  return (
    <Pressable
      onPress={() => {
        console.log('Task pressed:', task);
        // Add your navigation or action here
        navigation.navigate('ticket-details', {
          ticket: task,
        });
      }}
    >
      <View className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 mb-3">
        {/* Title and description with text truncation */}
        <View className="border-gray-200 dark:border-gray-700">
          <View className="flex-row items-center">
            <View className="w-10 h-10 rounded-full overflow-hidden">
              <Image
                source={{ uri: task.engineer.avatar }}
                className="w-full h-full"
              />
            </View>
            <View className="ml-3 flex-1">
              <View className="flex-row items-center">
                <BIText className="title">
                  {task.engineer.name}
                </BIText>
                {task.engineerType === 'engineer' && (
                  <View className="ml-2 bg-blue-100 px-2 py-0.5 rounded-full">
                    <BIText variant='caption' color='muted'>
                      Engineer
                    </BIText>
                  </View>
                )}
              </View>
              <View className="flex-row items-center mt-1">
                <Text className="text-xs text-gray-600 dark:text-gray-400">
                  {task.engineer.role}
                </Text>
              </View>
            </View>
          </View>
        </View>
        <View className="h-24 mt-2">
          <BIText variant="body" numberOfLines={1}>
            {task.title}
          </BIText>
          <BIText variant="caption" numberOfLines={3} color="muted">
            {task.description}
          </BIText>
        </View>

        {/* Progress bar */}
        <View className="mt-2">
          <View className="h-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <Animated.View
              className={`h-full ${getProgressColor(
                task.completionPercentage
              )}`}
              style={{
                width: progressAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              }}
            />
          </View>
          {!isAnimated && (
            <BIText variant="caption" className="mt-1 text-right">
              {task.completionPercentage}% Complete
            </BIText>
          )}
        </View>
      </View>
    </Pressable>
  );
};

const TasksScreen = () => {
  // Use the tickets context
  const { tickets, loading, error } = useTickets();
  const navigation = useNavigation();
  const { currentThread, pauseThread } = React.useContext(AssistantContext);
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === 'dark';
  // Filter out completed CEO tasks
  // console.log(JSON.stringify(tickets, null, 2), '<<< tickets');
  const filteredTickets = tickets
    // .filter(
    //   (ticket) =>
    //     !(
    //       (ticket.engineerType === 'api-pm' ||
    //         ticket.engineerType === 'ui-pm') &&
    //       ticket.title === 'Task Completed'
    //     )
    // )
    .sort((a, b) => {
      const dateA = a.createdAt;
      const dateB = b.createdAt;
      return dateB - dateA; // Sort in descending order
    });

  const canAddTasks =
    currentThread?.status === 'CREATED' ||
    currentThread?.status === 'PAUSED' ||
    currentThread?.status === 'COMPLETED';

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900 p-4">
        <ActivityIndicator
          size="large"
          color={isDarkMode ? '#F3F4F6' : '#111827'}
        />
        <BIText variant="caption" className="mt-4">
          Loading tasks...
        </BIText>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center bg-white dark:bg-gray-900 p-4">
        <BIText variant="caption">Error loading tasks</BIText>
        <BIText variant="caption">{error}</BIText>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white dark:bg-gray-900">
      <View className="px-4 pt-4 pb-2 bg-white dark:bg-gray-800 flex-row justify-between items-center">
        <View>
          <BIText variant='title'>
            Engineering Tasks
          </BIText>
          <BIText variant="subtitle" color="muted">
            {filteredTickets.length} tasks •{' '}
            {filteredTickets.filter((t) => t.status === 'COMPLETED').length}{' '}
            completed
          </BIText>
        </View>
        {canAddTasks && (
          <Pressable
            className={`px-4 py-2 rounded-lg bg-blue-500`}
            onPress={() => {
              if (!canAddTasks) return;
              navigation.navigate('ticket-create');
            }}
          >
            <Text className={`font-medium text-white`}>+ Add Task</Text>
          </Pressable>
        )}
        {!canAddTasks && (
          <Pressable
            className={`px-4 py-2 rounded-lg bg-blue-500`}
            onPress={() => {
              if (canAddTasks) return;
              pauseThread()
                .then(() => {
                  console.log('Thread paused');
                })
                .catch((error) => {
                  console.error('Error pausing thread:', error);
                });
            }}
          >
            <Text className={`font-medium text-white`}>Pause</Text>
          </Pressable>
        )}
      </View>
      {/* <View className="bg-gray-200 dark:bg-gray-700 justify-end items-end p-2" >
        <BIButton className='w-1/2'  onPress={() => {}}>
          Update Requirements
        </BIButton>
      </View> */}

      <FlatList
        data={filteredTickets}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => {
          return (
            <TaskItem
              task={item}
              isAnimated={
                !index &&
                currentThread.status !== 'COMPLETED' &&
                currentThread.status !== 'PAUSED'
              }
            />
          );
        }}
        contentContainerClassName="p-2"
        showsVerticalScrollIndicator={false}
      />
      <View className="h-20" />
    </View>
  );
};

export default TasksScreen;
