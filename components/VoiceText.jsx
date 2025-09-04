
import React from 'react';
import {View, Text, ScrollView} from 'react-native';

function VoiceText({text}) {
  return (
    <View className="flex-1 p-4 items-center bg-white">
      {/* <Text className="text-3xl font-bold text-purple-600 mb-4">Welcome!</Text> */}
      <ScrollView className="w-full">
        <Text className="text-lg text-gray-800 p-2">
          {text}
        </Text>
      </ScrollView>
    </View>
  );
}

export default VoiceText;
