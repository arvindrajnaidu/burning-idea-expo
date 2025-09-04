// App.js
import React, { useState, useRef, useEffect, useContext } from 'react';
import {
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ActivityIndicator,
  ScrollView,
  Keyboard,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Feather } from '@expo/vector-icons';
import { useTickets } from '@/providers/TicketsProvider';
import { AssistantContext } from '@/providers/AssistantProvider';
import { useNavigation } from 'expo-router';
import BIText from './ui/BIText';
import BIButton from './ui/BIButton';

const PRDReview = ({ prd, onApprove, onCancel }) => {
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
      <View className="flex-1 p-4 justify-center">
        <View className="p-4 items-center border-b border-blue-900">
          <BIText variant="title" className="mb-4">
            {`${prd.projectName} - Review`}
          </BIText>
        </View>

        <ScrollView className="flex-1 bg-white dark:bg-gray-900  p-4 rounded-lg shadow">
          <BIText variant="body">{prd.prdText}</BIText>
        </ScrollView>

        <View className="flex-row justify-between mt-6">
          <BIButton
            onPress={onCancel}
            variant="secondary"
            className="flex-1 mr-2"
          >
            <Text className="text-white font-medium">Cancel</Text>
          </BIButton>

          <BIButton
            onPress={onApprove}
            variant="primary"
            className="flex-1 mr-2"
          >
            <Text className="text-white font-medium">Approve</Text>
          </BIButton>
        </View>
      </View>
    </SafeAreaView>
  );
};

const pool_prd = {
  prdText: `
We are building a simple checklist application for the Gupta School of Swimming.
There will be two types of users: staff and admin. 
The staff will use the application to check off tasks, while the admin will manage the tasks and view reports.
The application will be used to manage daily checklists for the staff at the Gupta School of Swimming.

Admins will have the ability to modify the checklist, adding or removing tasks as needed. The system will also provide a weekly report for you to review the completed tasks.
Staff will be able to check off tasks as they complete them, and these changes will be saved automatically. Notes can be added optionally.

There will be two checklists: one for the morning and one for the evening.
The application will be used on iPads by the staff mark tasks as done, one checklist in the morning before 11 AM and the other at the end of the day before 11 PM.`,
  projectName: 'Gupta School of Swimming',
};

const MESSAGES_STORAGE_KEY = '@brainstorm_messages';

export default function Brainstorm() {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef(null);

  const [isLoading, setIsLoading] = useState(false);
  const [prd, setPRD] = useState();
  const { useCreateTicket } = useTickets();
  const createTicket = useCreateTicket();
  const { startNewThread } = useContext(AssistantContext);
  const navigation = useNavigation();
  const [createdThread, setCreatedThread] = useState(null);

  // Load messages from AsyncStorage
  const loadMessages = async () => {
    try {
      const stored = await AsyncStorage.getItem(MESSAGES_STORAGE_KEY);
      if (stored) {
        const parsedMessages = JSON.parse(stored);
        setMessages(parsedMessages);
      } else {
        // If no stored messages, set the welcome message
        const welcomeMessage = {
          id: '0',
          text: 'Hey there, I am Alex Chen your Co Founder! What are we going to build today? You can start by saying something like "I want to build an e-commerce app for my bakery"',
          isUser: false,
        };
        setMessages([welcomeMessage]);
      }
    } catch (error) {
      console.error('Error loading messages from AsyncStorage:', error);
      // Fallback to welcome message
      const welcomeMessage = {
        id: '0',
        text: 'Hey there, I am Alex Chen your Co Founder! What are we going to build today? You can start by saying something like "I want to build an e-commerce app for my bakery"',
        isUser: false,
      };
      setMessages([welcomeMessage]);
    }
  };

  // Save messages to AsyncStorage
  const saveMessages = async (messagesToSave) => {
    try {
      await AsyncStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(messagesToSave));
    } catch (error) {
      console.error('Error saving messages to AsyncStorage:', error);
    }
  };

  // Clear messages from AsyncStorage
  const clearMessages = async () => {
    try {
      await AsyncStorage.removeItem(MESSAGES_STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing messages from AsyncStorage:', error);
    }
  };

  // API call to the completion endpoint
  const callCompletionAPI = async (userMessage) => {
    setIsLoading(true);

    try {
      // Prepare conversation context
      const conversationHistory = messages.map((msg) => ({
        role: msg.isUser ? 'user' : 'assistant',
        content: msg.text,
      }));

      // Add the user's new message
      conversationHistory.push({
        role: 'user',
        content: userMessage,
      });

      // Add system message to guide the AI behavior
      let systemPrompt = `You are Alex Chen, a techincal co-founder who is about to build a product with a user who is the founder. 
Your task is to have a conversation with the founder and find out what they want to build.
The final output has to be a simple sentence describing the product.

Examples
I want to build Uber
I want to build Doordash
I want to build Tinder for my college
I want to build a checklist application for a swimming school
I want to build and attendance application for my school
I want to build a kids jobs portal with parental controls

Assume the founder is a non-technical.
Do not use technical jargon or abbreviations.
Keep conversation brief and to the point. Make smart assumptions instead of asking too many questions.

# Rules of engagement:
1. Be friendly and approachable.
3. Give the user examples of what they can ask.
4. Be clear and concise.
5. Be respectful and professional.
6. Do not ask all the questions at once.
7. Ask questions one by one, once you get the answer ask the next question.
8. Never ask any questions regarding the technology stack.

`;
     

      // Create the request payload
      const payload = {
        model: 'gpt-4', // or whatever model you're using
        messages: [
          { role: 'system', content: systemPrompt },
          ...conversationHistory,
        ],
        temperature: 0.8, // Higher temperature for more creativity
        max_tokens: 300,
        tools: [
          {
            type: 'function',
            function: {
              name: 'submitPRD',
              description:
                'Submit the final Product Requirements Document when the idea is fully formed',
              parameters: {
                type: 'object',
                properties: {
                  projectName: {
                    type: 'string',
                    description: 'The name of the project',
                  },
                  prdText: {
                    type: 'string',
                    description:
                      'The full PRD to be submitted. No emojis or markdown.',
                  },
                },
                required: ['prdText', 'projectName'],
              },
            },
          },
        ],
      };

      const completionURL =
        process.env.EXPO_PUBLIC_BURNING_IDEA_API_URL +
        '/core-api/v1/chat/completions';
      const response = await fetch(completionURL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok)
        throw new Error(`API call failed with status: ${response.status}`);
      const data = await response.json();

      const choice = data.choices[0];
      const message = choice.message;

      // Handle tool call if present
      if (message.tool_calls && message.tool_calls.length > 0) {
        for (const toolCall of message.tool_calls) {
          if (toolCall.function.name === 'submitPRD') {
            const args = JSON.parse(toolCall.function.arguments);
            setPRD({
              prdText: args.prdText,
              projectName: args.projectName,
            });
            return;
          }
        }
      }

      return message.content || '';
    } catch (error) {
      console.error('API call error:', error);
      return "Sorry, I'm having trouble connecting right now. Please try again.";
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async () => {
    if (inputText.trim() === '' || isLoading) return;

    // Add user message
    const userMessage = {
      id: Date.now().toString(),
      text: inputText,
      isUser: true,
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    const messageToBeSent = inputText;
    setInputText('');

    // Save messages to AsyncStorage after adding user message
    await saveMessages(updatedMessages);

    // Dismiss keyboard after sending
    // Keyboard.dismiss();

    // Get AI response
    const aiResponseText = await callCompletionAPI(messageToBeSent);
    if (!aiResponseText) return;

    // Add AI response to messages
    const aiResponse = {
      id: Date.now().toString(),
      text: aiResponseText,
      isUser: false,
    };

    const finalMessages = [...updatedMessages, aiResponse];
    setMessages(finalMessages);
    
    // Save messages to AsyncStorage after adding AI response
    await saveMessages(finalMessages);
  };

  // Auto-scroll to bottom when messages update
  useEffect(() => {
    if (flatListRef.current && messages.length > 0) {
      setTimeout(() => {
        flatListRef.current.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
      if (flatListRef.current && messages.length > 0) {
        flatListRef.current.scrollToEnd({ animated: true });
      }
    });
  
    return () => {
      showSubscription.remove();
    };
  }, [messages]);

  // Load messages when component mounts
  useEffect(() => {
    loadMessages();
  }, []);

  useEffect(() => {
    if (createdThread) {
      // Create a ticket with the PRD details for the CEO
      createTicket.mutate({
        title: prd.projectName,
        description: prd.prdText,
        engineerType: 'ceo',
        engineeringGroup: 'leadership',
      });
      setPRD(null);
      // Clear messages from AsyncStorage after PRD is approved
      clearMessages();
      navigation.goBack();
    }
  }, [createdThread]);

  const renderMessage = ({ item }) => (
    <View
      className={`max-w-4/5 p-3 rounded-2xl mb-3 ${
        item.isUser
          ? 'bg-green-100 self-end rounded-br-sm'
          : 'bg-white self-start rounded-bl-sm'
      }`}
    >
      <Text className="text-base leading-6">{item.text}</Text>
    </View>
  );

  if (prd) {
    return (
      <PRDReview
        prd={prd}
        onApprove={() => {
          startNewThread('api', prd.projectName).then((thread) => {
            console.log(thread, '<<< started new thread');
            setCreatedThread(thread);
          });
        }}
        onCancel={() => {
          setPRD(null);
          navigation.goBack();
        }}
      />
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-white dark:bg-gray-900"
      keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
    >
      <View className="p-4 items-center border-b border-blue-900">
        <BIText variant="title">Product Requirements Chat</BIText>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        className="flex-1 bg-white dark:bg-gray-700"
        contentContainerStyle={{ padding: 16, paddingBottom: 80}}
      />

      <View className="flex-row p-2">
        <TextInput
          className="flex-1 bg-gray-100 rounded-md p-2 py-3 max-h-24"
          value={inputText}
          onChangeText={setInputText}
          placeholder="What do you want to build?"
          placeholderTextColor="#9ca3af"
          multiline
          editable={!isLoading}
        />
        {isLoading ? (
          <View className="bg-blue-500 rounded-full w-12 h-12 items-center justify-center ml-2">
            <ActivityIndicator color="#ffffff" />
          </View>
        ) : (
          <TouchableOpacity
            className="bg-blue-500 rounded-full w-12 h-12 items-center justify-center ml-2"
            onPress={sendMessage}
          >
            <Feather name="send" size={20} color="white" />
          </TouchableOpacity>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}