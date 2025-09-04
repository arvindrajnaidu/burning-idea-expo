import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useTickets } from '@/providers/TicketsProvider';
import { AssistantContext } from '@/providers/AssistantProvider';
import { Ionicons } from '@expo/vector-icons';
import BIButton from '@/components/ui/BIButton';
import BIText from '@/components/ui/BIText';

const TicketDetails = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { getTicketById, updateTicket } = useTickets();
  const { currentThread } = React.useContext(AssistantContext);
  const [ticket, setTicket] = useState(route.params?.ticket || {});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Check if the user can edit this ticket
  const canEditTicket =
    currentThread?.status === 'CREATED' ||
    currentThread?.status === 'PAUSED' ||
    currentThread?.status === 'COMPLETED';

  console.log(JSON.stringify(ticket, null, 2)  , '<<< ticket');
  return (
    <View className="flex-1 bg-white dark:bg-gray-900">
      {/* Header */}
      <View className="px-4 py-3 bg-white dark:bg-gray-800 flex-row items-center justify-between border-b border-gray-200 dark:border-gray-700">
        <BIText
          variant='title'
          numberOfLines={1}
        >
          Ticket Details
        </BIText>
        <BIButton variant="transparent" onPress={() => navigation.goBack()} round>
          <Ionicons name="close" size={24} color="#6b7280" />
        </BIButton>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Main ticket info card */}
        <View className="bg-white dark:bg-gray-800 m-4 rounded-lg shadow-md p-4">
          <Text className="text-2xl font-bold text-gray-900 dark:text-white">
            {ticket.title}
          </Text>

          {/* Status badge */}
          {/* <View className={`mt-2 self-start rounded-full px-3 py-1 ${
            ticket.status === 'COMPLETED' ? 'bg-green-100 dark:bg-green-900' :
            ticket.status === 'IN_PROGRESS' ? 'bg-blue-100 dark:bg-blue-900' :
            'bg-gray-100 dark:bg-gray-700'
          }`}>
            <Text className={`text-xs font-medium ${
              ticket.status === 'COMPLETED' ? 'text-green-800 dark:text-green-200' :
              ticket.status === 'IN_PROGRESS' ? 'text-blue-800 dark:text-blue-200' :
              'text-gray-800 dark:text-gray-200'
            }`}>
              {ticket.status.replace('_', ' ')}
            </Text>
          </View> */}

          {/* Engineer info */}
          <View className="mt-4 flex-row items-center">
            <View className="w-12 h-12 rounded-full overflow-hidden">
              <Image
                source={{ uri: ticket.engineer.avatar }}
                className="w-full h-full"
              />
            </View>
            <View className="ml-3">
              <View className="flex-row items-center">
                <Text className="text-sm font-medium text-gray-900 dark:text-white">
                  {ticket.engineer.name}
                </Text>
                {ticket.engineerType === 'ceo' && (
                  <View className="ml-2 bg-purple-100 px-2 py-0.5 rounded-full">
                    <Text className="text-xs text-purple-800 font-medium">
                      CEO
                    </Text>
                  </View>
                )}
                {ticket.engineerType === 'engineer' && (
                  <View className="ml-2 bg-blue-100 px-2 py-0.5 rounded-full">
                    <Text className="text-xs text-blue-800 font-medium">
                      Engineer
                    </Text>
                  </View>
                )}
              </View>
              <Text className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                {ticket.engineer.role}
              </Text>
            </View>
          </View>

          {/* Description */}
          <View className="mt-4">
            <Text className="font-medium text-gray-800 dark:text-gray-200 mb-2">
              Description
            </Text>
            <Text className="text-gray-600 dark:text-gray-400">
              {(ticket.args?.data || 'No Code') + `\n\n` + ticket.description}
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default TicketDetails;
