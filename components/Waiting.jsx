import React from 'react';
import {View, Text} from 'react-native';

function Waiting() {
  return (
    <View className="flex-1 p-6 items-center justify-center bg-white">
      <Text className="text-3xl font-bold text-purple-600 mb-4">Welcome!</Text>
      <View className="w-full">
        <Text className="text-lg text-gray-800 p-2">
          Waiting!
        </Text>
      </View>
    </View>
  );
}

export default Waiting;
