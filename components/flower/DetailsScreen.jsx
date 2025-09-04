import React, {useContext, useState} from 'react';
import {
  View,
  KeyboardAvoidingView,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons.js';
import {RichEditor} from 'react-native-pell-rich-editor';


const CloseIcon = ({color}) => (
  <Ionicons name="close-outline" size={32} color={color} />
);

const HeaderBar = () => {
  const navigation = useNavigation();

  return (
    <View className="flex-row m-4">
      <View className="flex-1"></View>
      <View className="items-center justify-center"></View>
      <View className="flex-1 justify-end flex-row">
        <Pressable
          onPress={() => {
            navigation.goBack();
          }}>
          <CloseIcon color="black" />
        </Pressable>
      </View>
    </View>
  );
};

const DetailsScreen = () => {
  return (
    <SafeAreaView className="flex-1">
      <HeaderBar />
      <KeyboardAvoidingView>
        <RichEditor
          ref={r => (this.richtext = r)}
          className="m-2"
          initialContentHTML={
            'Hello <b>World</b> <p>this is a new paragraph</p> <p>this is another new paragraph</p>'
          }
          editorInitializedCallback={() => {}}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default DetailsScreen;
