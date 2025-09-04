import React, {useRef, useState} from 'react';
import ErrorView from './Error.jsx';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
} from 'react-native';


const ChatComponent = () => {
//   const {investPortfolio, childId, sessionId} = useUser();

  const [messages, setMessages] = useState([
    {
      content: JSON.stringify({}),
      role: 'system',
    },
  ]);
  const [followUpQuestions, setFollowUpQuestions] = useState([]);

  const [inputText, setInputText] = useState('');
  const scrollViewRef = useRef();
//   const {getResponse} = useMistral(childId, sessionId);

  const sendMessage = () => {
    if (inputText.trim()) {
      const newMessages = [...messages, {role: 'user', content: inputText}];
      setMessages(newMessages);
      setInputText('');
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({animated: true}); // Step 2: Scroll to bottom after message is sent
      }, 100);

      getResponse(newMessages).then(response => {
        setMessages([
          ...newMessages,
          {role: 'assistant', content: response.content},
        ]);
        if (
          response.followUpQuestions &&
          Array.isArray(response.followUpQuestions)
        ) {
          setFollowUpQuestions([...response.followUpQuestions].slice(0, 2));
        }

        setTimeout(() => {
          scrollViewRef.current?.scrollToEnd({animated: true}); // Step 2: Scroll to bottom after message is sent
        }, 100);
      });
    }
  };

  const displayMessages = messages.filter(m => m.role !== 'system');
  const isLastMessageFromUser =
    displayMessages.length > 0 &&
    displayMessages[displayMessages.length - 1].role === 'user';

  return (
    <SafeAreaView className="flex-1">
      {/* <View style={styles.container}> */}
        <ScrollView className="flex-1" ref={scrollViewRef}>
          {displayMessages.length === 0 && (
            <View className="flex-1 justify-center items-center">
              <View className="justify-center items-center mt-12">
                <Text className="text-lg m-4">
                  Let us build an app together by combining your components. What do you say I do first?
                </Text>
                {/* <TouchableOpacity
                  onPress={() => setInputText('How do I buy stocks?')}
                  className="bg-mint rounded-md p-2 m-2 w-64 items-center justify-center">
                  <Text className="text-black">How do I buy stocks?</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() =>
                    setInputText('Can you compare Apple and Tesla?')
                  }
                  className="bg-mint rounded-md p-2 m-2 w-64 items-center justify-center">
                  <Text className="text-black">
                    Can you compare Apple and Tesla?
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setInputText('Should I buy Microsoft?')}
                  className="bg-mint rounded-md p-2 m-2 w-64 items-center justify-center">
                  <Text className="text-black">Should I buy Microsoft?</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() =>
                    setInputText(
                      'How much money does Amazon make on its cloud services?',
                    )
                  }
                  className="bg-mint rounded-md p-2 m-2 w-64 items-center justify-center">
                  <Text className="text-black">
                    How much money does Amazon make on its cloud services?
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setInputText('How is my portfolio doing?')}
                  className="bg-mint rounded-md p-2 m-2 w-64 items-center justify-center">
                  <Text className="text-black">How is my portfolio doing?</Text>
                </TouchableOpacity> */}
              </View>
            </View>
          )}
          {displayMessages.map((message, index) => (
            <View
              key={index}
              className={`${
                message.role === 'assistant'
                  ? 'bg-lightMint'
                  : 'bg-lightMidBlue'
              } p-3 flex-row rounded-lg m-2`}>
              {/* <View>
                {message.role === "assistant" ? (
                  <MaterialCommunityIcons
                    name="robot-outline"
                    size={28}
                    color="black"
                  />
                ) : (
                  <FontAwesome5 name="user" size={24} color="black" />
                )}
              </View> */}
              <View className="flex-1 mx-2">
                <Text className="text-black text-lg text-wrap">
                  {message.content}
                </Text>
              </View>
            </View>
          ))}
          {!isLastMessageFromUser && followUpQuestions.length > 0 ? (
            <View className="p-3">
              <Text className="text-md">
                {'Select one of the following to continue learning '}
              </Text>
            </View>
          ) : null}
          {!isLastMessageFromUser && followUpQuestions
            ? followUpQuestions.map((q, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => {
                    setInputText(q.question);
                  }}
                  className="bg-violet flex-1 p-3 flex-row rounded-lg m-2">
                  <Text className="text-white text-lg text-wrap">
                    {q.question}
                  </Text>
                </TouchableOpacity>
              ))
            : null}
        </ScrollView>
        <View className="flex-row items-center p-2 mb-8">
          <TextInput
            className="flex-1 bg-white rounded-md p-3 border-2 border-gray-300"
            placeholder="Type a message"
            value={inputText}
            onChangeText={setInputText}
            onEndEditing={sendMessage}
          />
          <TouchableOpacity
            onPress={sendMessage}
            className="ml-2 bg-navy rounded-md p-3">
            <Text className="text-white">Send</Text>
          </TouchableOpacity>
        </View>
      {/* </View> */}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    height: '100%',
    // marginTop: 24,
    // marginBottom: 24,
    // marginLeft: 16,
    // marginRight: 16,
    flex: 1,
  },
});

const AppChat = props => {
  try {
    return <ChatComponent {...props} />;
  } catch (e) {
    console.error(e);
    return <ErrorView />;
  }
};

export default AppChat;
