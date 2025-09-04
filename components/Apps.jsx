import React, {useContext, useEffect, useState} from 'react';
import {Button, FlatList, Animated, Text, View} from 'react-native';
import {AssistantContext} from '../providers/AssistantProvider';
import {TouchableOpacity, Swipeable} from 'react-native-gesture-handler';
import {useNavigation} from '@react-navigation/native';
import {format} from 'date-fns';
import Ionicons from '@expo/vector-icons/Ionicons';

const Chevron = ({color}) => (
  <Ionicons name="chevron-back" size={20} color={color} />
);

const SwipeableItem = ({item, onDelete, goToDetails, goToDev}) => {
  // console.log(item.created_at, '<<< item');
  const formattedCreatedAt = format(
    new Date(item.created_at * 1000),
    'MMM d, yyyy h:mm a',
  );

  const renderRightActions = (progress, dragX) => {
    return (
      <TouchableOpacity onPress={() => onDelete(item.id)}>
        <View className="bg-red-500 h-20 m-1 rounded-lg p-4 justify-center items-center">
          {/* <Text className="text-white p-2 text-lg">Delete</Text> */}
          <Chevron color="white" />
        </View>
      </TouchableOpacity>
    );
  };
  return (
    <Swipeable renderRightActions={renderRightActions}>
      <TouchableOpacity onPress={goToDev}>
        <View className="bg-purple-100 h-20 m-1 rounded-lg p-4 justify-between flex-row border-2 border-red-100">
          <View>
            <Text className="text-lg">{item.name}</Text>
            <Text className="text-sm text-gray-700">{formattedCreatedAt}</Text>
          </View>
          <View>
            <Ionicons name="chevron-forward" size={24} color="black" />
          </View>
        </View>
      </TouchableOpacity>
    </Swipeable>
  );
};

const Apps = ({setEnabled, enabled}) => {
  console.log(enabled, '<<< enabled');
  // State to hold the list of threads
  const {apps, setCurrentApp, deleteApp} =
    useContext(AssistantContext);

  const navigation = useNavigation();
  const renderItem = ({item}) => {
    return (
      <SwipeableItem
        item={item}
        goToDev={() => {
          if (!enabled) {
            return;
          }
          // console.log(item, '<<< setting item in Threads item');
          navigation.navigate('Dev');
          setCurrentApp(item);
          setEnabled(false);
        }}
        goToDetails={() => {
          if (!enabled) {
            return;
          }
          setCurrentApp(item);
          navigation.navigate('ThreadDetails');
        }}
        onDelete={() => {
          if (!enabled) {
            return;
          }
          deleteApp(item.id);
        }}
      />
    );
  };

  if (apps && apps.length === 0) {
    return (
      <View className="flex-1 p-10">
        <Text className="text-2xl text-center my-10 text-ideaText">
          {'Welcome to Burning Idea'}
        </Text>
        <Text className="text-lg text-center text-ideaText">{`You currently have no components. 
        Tap on the "New" button to create one.`}</Text>
      </View>
    );
  }
  return (
    <View className="flex-1">
      {/* <Text className="text-xl my-4 mx-2">Your Components</Text> */}
      {apps.isLoading ? (
        <Text>{'Loading ...'}</Text>
      ) : (
        <FlatList
          data={apps}
          renderItem={renderItem}
          keyExtractor={item => item.id.toString()} // Assuming each thread has a unique 'id'
        />
      )}
    </View>
  );
};

export default Apps;
