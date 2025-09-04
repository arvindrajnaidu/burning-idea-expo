import React, {useContext, useEffect, useState} from 'react';
import {View, Button, Text, TouchableOpacity} from 'react-native';
import {AssistantContext} from '../providers/AssistantProvider.js';
import {Modal, Portal, TextInput} from 'react-native-paper';
import {useNavigation} from '@react-navigation/native';

const DevHeader = () => {
  const {currentThread, updateThreadName} = useContext(AssistantContext);
  const [visible, setVisible] = React.useState(false);
  const navigation = useNavigation();

  const [localThreadName, setLocalThreadName] = useState(
    currentThread ? currentThread.name : 'Unknown',
  );

  const showModal = () => {
    navigation.navigate('ThreadDetails');
  };
  // const hideModal = () => {
  //   if (localThreadName && localThreadName.length > 0) {
  //       updateThreadName(localThreadName);
  //   }
  //   setVisible(false);
  // };
  // const containerStyle = {
  //   backgroundColor: 'white',
  //   padding: 20,
  //   margin: 20,
  //   borderRadius: 10,
  // };

  return (
    <View className="items-center justify-center">
      <TouchableOpacity onPress={showModal}>
        <Text className="text-md text-center text-ideaText">
          Project: {currentThread ? currentThread.name : 'Unknown'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default DevHeader;
