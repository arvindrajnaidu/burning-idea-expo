import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTickets } from '@/providers/TicketsProvider';
import { useNavigation } from 'expo-router';
import BIButton from '@/components/ui/BIButton';
import BIText from '@/components/ui/BIText';

const TicketCreationScreen = () => {
  const { useCreateTicket, tickets } = useTickets();
  const createTicket = useCreateTicket();
  const navigation = useNavigation();
  // const isFirstTicket = tickets && tickets.length === 0;

  const [ticketData, setTicketData] = useState({
    title: '',
    description: '',
    engineerType: '',
    engineeringGroup: '',
  });

  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!ticketData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!ticketData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (ticketData.description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateTicket = () => {
    if (!validateForm()) {
      return;
    }

    createTicket.mutate({
      title: ticketData.title,
      description: ticketData.description,
      engineerType: ticketData.engineerType,
      engineeringGroup: ticketData.engineeringGroup,
    });

    Alert.alert('Success', 'Ticket created successfully');
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
      className="bg-white dark:bg-gray-900"
    >
      <View className="flex-1">
        {/* Header */}
        <View className="px-4 pt-3 pb-1 border-b border-gray-200 dark:border-gray-700">
          <View className="flex-row justify-between items-center">
            <BIText variant='title' color='primary'>Create Task</BIText>
            <BIButton round variant='secondary' className="mx-2" onPress={() => navigation.goBack()}>
            <Ionicons
                name="close-outline"
                size={24}
                color={Platform.OS === 'ios' ? '#3b82f6' : '#60a5fa'}
              />
            </BIButton>
            {/* <TouchableOpacity
              onPress={() => navigation.goBack()}
              className="p-2 rounded-full bg-gray-100 dark:bg-gray-800"
            >
              <Ionicons
                name="close-outline"
                size={24}
                color={Platform.OS === 'ios' ? '#3b82f6' : '#60a5fa'}
              />
            </TouchableOpacity> */}
          </View>
        </View>

        <ScrollView
          className="flex-1  p-4"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24 }}
        >
          {/* Title Input */}
          <View className="mb-4">
            <Text className="text-base font-medium mb-1 text-gray-800 dark:text-gray-200">
              Title <Text className="text-red-500">*</Text>
            </Text>
            <TextInput
              className={`p-3 rounded-lg text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-gray-800 ${
                errors.title ? 'border border-red-500' : ''
              }`}
              placeholder="Enter ticket title"
              placeholderTextColor="#9ca3af"
              value={ticketData.title}
              onChangeText={(text) =>
                setTicketData({ ...ticketData, title: text })
              }
            />
            {errors.title && (
              <Text className="text-red-500 text-sm mt-1">{errors.title}</Text>
            )}
          </View>

          {/* Description Input */}
          <View className="mb-4">
            <Text className="text-base font-medium mb-1 text-gray-800 dark:text-gray-200">
              Description <Text className="text-red-500">*</Text>
            </Text>
            <TextInput
              className={`p-3 rounded-lg text-gray-800 dark:text-gray-200 bg-gray-100 dark:bg-gray-800 min-h-[120px] ${
                errors.description ? 'border border-red-500' : ''
              }`}
              placeholder="Provide a detailed description of the change you want to make"
              placeholderTextColor="#9ca3af"
              multiline
              textAlignVertical="top"
              value={ticketData.description}
              onChangeText={(text) =>
                setTicketData({ ...ticketData, description: text })
              }
            />
            {errors.description && (
              <Text className="text-red-500 text-sm mt-1">
                {errors.description}
              </Text>
            )}
          </View>

          {/* Priority Selection */}
          {/* <View className="mb-4">
            <Text className="text-base font-medium mb-2 text-gray-800 dark:text-gray-200">
              Priority
            </Text>
            <View className="flex-row flex-wrap">
              {priorityOptions.map((option) => (
                <TouchableOpacity
                  key={option.id}
                  className={`mr-2 mb-2 px-4 py-2 rounded-full border ${
                    ticketData.priority === option.id
                      ? 'bg-opacity-20 dark:bg-opacity-30'
                      : 'bg-transparent border-gray-300 dark:border-gray-600'
                  }`}
                  style={{
                    backgroundColor: ticketData.priority === option.id ? `${option.color}20` : 'transparent',
                    borderColor: ticketData.priority === option.id ? option.color : undefined,
                  }}
                  onPress={() => setTicketData({ ...ticketData, priority: option.id })}>
                  <Text
                    style={{ color: ticketData.priority === option.id ? option.color : '#6b7280' }}
                    className="text-sm font-medium">
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View> */}

          {/* Engineering Group Selection */}
          <View className="mb-4">
            <Text className="text-base font-medium mb-2 text-gray-800 dark:text-gray-200">
              Assign To
            </Text>
            <View className="flex-row flex-wrap">
              {[
                {
                  engineeringGroup: 'leadership',
                  engineerType: 'ceo',
                  label: 'Co Founder',
                },
                {
                  engineeringGroup: 'backend',
                  engineerType: 'api-pm',
                  label: 'Backend',
                },
                {
                  engineeringGroup: 'frontend',
                  engineerType: 'ui-pm',
                  label: 'User Interface',
                },
              ].map((group) => (
                <TouchableOpacity
                  key={group.engineerType}
                  className={`mr-2 mb-2 px-4 py-2 rounded-full border ${
                    ticketData.engineeringGroup === group.engineeringGroup
                      ? 'bg-blue-500 border-blue-500'
                      : 'bg-transparent border-gray-300 dark:border-gray-600'
                  }`}
                  onPress={() =>
                    setTicketData({
                      ...ticketData,
                      engineeringGroup: group.engineeringGroup,
                      engineerType: group.engineerType,
                    })
                  }
                >
                  <Text
                    className={`text-sm ${
                      ticketData.engineeringGroup === group.engineeringGroup
                        ? 'text-white'
                        : 'text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {group.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Engineer Type Selection */}
          {/* <View className="mb-4">
            <Text className="text-base font-medium mb-2 text-gray-800 dark:text-gray-200">
              Assign To
            </Text>
            <View className="flex-row flex-wrap">
              {engineerTypes.map((type) => (
                <TouchableOpacity
                  key={type.id}
                  className={`mr-2 mb-2 px-4 py-2 rounded-full border ${
                    ticketData.engineerType === type.id
                      ? 'bg-blue-500 border-blue-500'
                      : 'bg-transparent border-gray-300 dark:border-gray-600'
                  }`}
                  onPress={() => setTicketData({ 
                    ...ticketData, 
                    engineerType: type.id,
                    engineeringGroup: type.group
                  })}>
                  <Text
                    className={`text-sm ${
                      ticketData.engineerType === type.id
                        ? 'text-white'
                        : 'text-gray-700 dark:text-gray-300'
                    }`}>
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View> */}
          <View className="py-3 flex-row items-center border-t border-gray-200 dark:border-gray-700">
            {/* <TouchableOpacity
            className="px-6 py-3 bg-gray-200 dark:bg-gray-700 rounded-lg mr-3"
            onPress={() => navigation.goBack()}>
            <Text className="text-gray-800 dark:text-gray-200 font-medium">Cancel</Text>
          </TouchableOpacity> */}
            <BIButton variant="primary" onPress={handleCreateTicket}>
              Create Task
            </BIButton>
          </View>
        </ScrollView>

        {/* Bottom action bar */}
      </View>
    </KeyboardAvoidingView>
  );
};

export default TicketCreationScreen;
