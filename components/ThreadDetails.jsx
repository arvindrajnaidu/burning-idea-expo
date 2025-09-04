import React, {useContext, useEffect, useState} from 'react';
import {View, Text, KeyboardAvoidingView} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {NativeModules} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {AssistantContext} from '../providers/AssistantProvider.js';
import {TextInput, Button, IconButton, Snackbar} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons.js';

const {DeveloperViewControllerManager} = NativeModules;

const getCodeFromText = assistantMessage => {
  const backtickPattern = /```jsx([\s\S]*)```/;
  const matches = assistantMessage.match(backtickPattern);
  if (matches && matches[1]) {
    console.log('Setting latest code');
    return matches[1];
  }
  return null;
};

const MessageDetail = ({message}) => {
  // console.log(JSON.stringify(message, null, 2), '<<< message');
  return (
    <View className="flex-1 bg-black p-2 my-2 rounded-sm">
      <Text className="text-lg text-white">Message: {message.content}</Text>
      {/* <Text className="text-lg">ID: {message.id}</Text> */}
    </View>
  );
};

const NameForm = ({thread, updateThreadName}) => {
  const [name, setName] = useState(thread.name || '');
  const [visible, setVisible] = React.useState(false);

  const onToggleSnackBar = () => setVisible(!visible);

  const onDismissSnackBar = () => setVisible(false);

  const handleNameChange = text => {
    setName(text);
  };

  const handleSubmit = () => {
    // setName('');
    updateThreadName(name).then(() => {
      setVisible(true);
    });
  };

  return (
    <View className="flex-1">
      <TextInput
        label="Name"
        value={name}
        onChangeText={handleNameChange}
        mode="outlined"
        style={{marginBottom: 20}}
      />
      <Button mode="contained" onPress={handleSubmit} className="bg-emerald-400">
        <Text className="text-lg">Submit</Text>
      </Button>
      <Snackbar
        visible={visible}
        onDismiss={onDismissSnackBar}
        duration={1500}
        className="bg-green-600">
        <Text className="text-lg">Saved!</Text>
      </Snackbar>
    </View>
  );
};

// export default NameForm;

const Chevron = () => <Ionicons name="chevron-back" size={20} color="black" />;

const ThreadDetails = () => {
  const [messages, setMessages] = useState([]);
  const navigation = useNavigation();
  const {getThreadMessages, updateThreadName, currentThread} =
    useContext(AssistantContext);

  useEffect(() => {
    const getMessages = async () => {
      const msgs = await getThreadMessages();

      // console.log(JSON.stringify(msgs, null, 2), '<<< msgs');
      const codeMessages = msgs
        // .filter(
        //   msg => msg.role === 'assistant' && msg.content[0].type === 'text' && getCodeFromText(msg.content[0].text.value),
        // )

        .map(msg => ({
          content: msg.content,
          id: msg.id,
          createdAt: msg.createdAt,
        }));
      // console.log(JSON.stringify(codeMessages, null, 2), '<<< msgs');
      setMessages(codeMessages);
    };
    getMessages();
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView behavior="padding" className="flex-1">
      <View className="flex-row">
        <View className="flex-1">
          <IconButton
            icon={Chevron}
            size={20}
            onPress={() => {
              navigation.goBack();
            }}
          />
        </View>
        <View className="flex-1" />
      </View>
      <View className="flex-1 m-4 mx-10">
        <Text className="text-xl font-bold my-4">Idea Name</Text>
        <NameForm thread={currentThread} updateThreadName={updateThreadName} />
      </View>

      {/* <ScrollView StatusBar barStyle={'dark-content'} className="flex-1 p-4">
        <View className="flex-1">
          <Text className="text-xl font-bold my-4">Thread Details</Text>
        </View>
        {currentThread && (
          <View className="flex-1">
            <Text className="text-lg">Name: {currentThread.name}</Text>
            <Text className="text-lg">ID: {currentThread.id}</Text>
          </View>
        )}

        {messages &&
          messages.map(message => <MessageDetail message={message} key={message.id}/>)}
      </ScrollView> */}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ThreadDetails;
