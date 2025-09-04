import React, {useState} from 'react';
import { Text } from 'react-native';
import {ScrollView} from 'react-native-gesture-handler';

const YAMLViewer = ({yaml}) => {
  // Handle arrays and objects
  return (
    <ScrollView className="p-1 bg-ideaBgLight">
      <Text>{yaml}</Text>
    </ScrollView>
  );
};
export default YAMLViewer;
