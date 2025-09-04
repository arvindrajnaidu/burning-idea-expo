import React, {useState} from 'react';
import {ScrollView, View, Text, TouchableOpacity} from 'react-native';
import {List, Checkbox} from 'react-native-paper';
import {styled} from 'nativewind';
import {useAssistant} from '../providers/AssistantProvider';
import Ionicons from '@expo/vector-icons/Ionicons';

function Suggestion({suggestion}) {
  return (
    <View className="bg-blue-100 my-2 p-1 rounded-md">
      <Text className="text-gray-600 text-lg p-1">{suggestion}</Text>
    </View>
  );
}

const types = {
  game: {
    introText:
      'Yo, I am Sara. I can build simple 2d games. Here are a few things you can ask me to do ...',
    suggestions: [
      '"Build a tic tac toe game"',
      '"Create hangman"',
      '"Build a Wordle clone"',
    ],
  },
  form: {
    introText:
      'Hey, I am Jane. I can build apps that are based on forms and data collection. With lists and detail views.  ...',
    suggestions: [
      '"Build a calculator"',
      '"Create a to-do list"',
      '"Build a contact form"',
    ],
  },
  api: {
    introText:
      `🌟 Hey there! Looks like we're building a Backend API together! 🚀 Here are a few examples of the things you can ask me to whip up for you ..`,
    suggestions: [
      '"A catalog API for a clothing store"',
      '"An API for a todo list"',
      '"An API for a blog"',
    ],
  },
  gpt: {
    introText:
      `Let's launch this! Describe who the Chat Bot is and how it answers user questions. For example ...`,
    suggestions: [
      '"You are a Uncle Scrooge who is always grumpy. You should never answer a question directly, instead you should always answer with a question"',
    ],
  },
  general: {
    introText:
      '🎉 What are we going to build? 🤔. Here are a few awesome ideas you can ask me to help with: 🚀',
    suggestions: [
      '"Build a tic tac toe game"',
      '"Build a Wordle clone"',
      '"Create a to-do list"',
      '"Build a calculator"',
    ],
  },
};

function Welcome({type = 'game'}) {
  const {introText, suggestions} = types[type];  
  return (
    <View className="flex-1 p-4  bg-white">
      <Text className="text-2xl font-bold text-purple-600 mb-4 p-2">
        Wassup??
      </Text>
      <View className="w-full">
        <Text className="text-lg text-gray-800 p-2">{introText}</Text>
      </View>

      <View className="items-start mx-2">
        {
          suggestions.map((suggestion, index )=> (
            <Suggestion key={`sug-${index}`} suggestion={suggestion} />
          ))
        }
        {/* <Suggestion suggestion={suggestions[0]} /> */}
        {/* <Suggestion suggestion={suggestions[1]} />
        <Suggestion suggestion={suggestions[2]} /> */}
      </View>

      {/* <View className="w-full mt-10 bg-blue-100 rounded-xl">
        <Text className="text-md text-gray-800 p-4">
          As I write code, you will be seeing a few ads. I hope you dont mind ..
        </Text>
      </View> */}
    </View>
  );
}

export default Welcome;
