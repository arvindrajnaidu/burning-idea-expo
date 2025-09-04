import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  ActivityIndicator,
  TextInput,
  FlatList,
} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useAppUsers} from '@/providers/AppUsersProvider';
import BIText from '@/components/ui/BIText';
import BIButton from '@/components/ui/BIButton';

const {height, width} = Dimensions.get('window');

const UsersScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {environment = 'production', threadId} = route.params || {};

  // Access the users context
  const {
    users,
    loading,
    error,
    // getUsersBySearchTerm,
  } = useAppUsers();

  // State for search and filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedRole, setSelectedRole] = useState('all');

  // Get filtered users
  const getFilteredUsers = () => {
    let filteredUsers = users;

    // Apply search filter
    if (searchTerm) {
      filteredUsers = getUsersBySearchTerm(searchTerm);
    }

    // Apply status filter
    if (selectedStatus !== 'all') {
      filteredUsers = filteredUsers.filter(
        user => user.status === selectedStatus,
      );
    }

    // Apply role filter
    if (selectedRole !== 'all') {
      filteredUsers = filteredUsers.filter(
        user => user.role === selectedRole,
      );
    }

    return filteredUsers;
  };

  const filteredUsers = getFilteredUsers();

  // Available statuses
  //   const statuses = ['all', 'active', 'inactive', 'suspended'];

  // Get available roles from USER_ROLES
  //   const roles = ['all', ...Object.values(USER_ROLES).map(role => role.displayName)];
  // Gather all the roles from the users
  const roles = ['all', ...new Set(users.map(user => user.role))];

  const navigateToUserDetails = userId => {
    // navigation.navigate('UserDetails', {userId});
  };

  const createNewUser = () => {
    navigation.navigate('CreateUser');
  };

  return (
    <View className="flex-1 bg-white dark:bg-gray-900">
      {/* Screen header */}
      <View className="flex-row items-center justify-between px-4 pt-6 pb-4 border-b border-gray-100 dark:border-gray-800">
        <View className="flex-row items-center">
          <Ionicons
            name="people-outline"
            size={24}
            color={environment === 'production' ? '#3b82f6' : '#8b5cf6'}
            className="mr-3"
          />
          <Text className="text-xl mx-2 font-semibold text-gray-900 dark:text-white">
            Users
          </Text>
        </View>
        <BIButton variant="transparent" onPress={() => navigation.goBack()} round>
          <Ionicons name="close" size={24} color="#6b7280" />
        </BIButton>
      </View>

      {/* Filter options */}
      <View className="px-4 py-2 border-b border-gray-100 dark:border-gray-800">
        <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Filters
        </Text>

        {/* Role filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {roles.map(role => (
            <TouchableOpacity
              key={role}
              className={`mr-2 px-3 py-1 rounded-full ${
                selectedRole === role
                  ? 'bg-purple-100 dark:bg-purple-900'
                  : 'bg-gray-100 dark:bg-gray-800'
              }`}
              onPress={() => setSelectedRole(role)}>
              <Text
                className={`text-sm ${
                  selectedRole === role
                    ? 'text-purple-800 dark:text-purple-200'
                    : 'text-gray-800 dark:text-gray-200'
                }`}>
                {role === 'all' ? 'All Roles' : role}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* User list */}
      <View className="flex-1">
        {loading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#3b82f6" />
            <Text className="mt-2 text-gray-600 dark:text-gray-400">
              Loading users...
            </Text>
          </View>
        ) : error ? (
          <View className="flex-1 justify-center items-center px-4">
            <Ionicons name="alert-circle-outline" size={36} color="#ef4444" />
            <Text className="mt-2 text-red-500 text-center">
              Error loading users: {error}
            </Text>
          </View>
        ) : filteredUsers.length === 0 ? (
          <View className="flex-1 justify-center items-center px-4">
            <Ionicons name="people-outline" size={36} color="#9ca3af" />
            <Text className="mt-2 text-gray-500 dark:text-gray-400 text-center">
              No users found matching your criteria.
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredUsers}
            keyExtractor={item => item.id}
            contentContainerClassName="px-4 py-2"
            renderItem={({item}) => (
              <TouchableOpacity
                className="flex-row items-center p-3 mb-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 shadow-sm"
                onPress={() => navigateToUserDetails(item.id)}>
                <View className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 justify-center items-center mr-3">
                  {item.photoURL ? (
                    <Image
                      source={{uri: item.photoURL}}
                      className="w-10 h-10 rounded-full"
                    />
                  ) : (
                    <Text className="text-lg font-bold text-gray-500 dark:text-gray-300">
                      {item.displayName?.charAt(0) ||
                        item.email?.charAt(0) ||
                        '?'}
                    </Text>
                  )}
                </View>

                <View className="flex-1 justify-center">
                  <View className="flex-row justify-between">
                    <Text className="text-base font-medium text-gray-900 dark:text-white">
                      {item.displayName || item.email}
                    </Text>
                  </View>

                  <View className="flex-row justify-between mt-1">
                    <BIText variant='caption'>
                      Role: {item.role ? item.role.toUpperCase() : 'N/A'}
                    </BIText>
                    <BIText variant='caption'>
                      Username: {item.username}
                    </BIText>
                  </View>
                </View>
              </TouchableOpacity>
            )}
          />
        )}
      </View>

      {/* Floating action button to create new user */}
      {/* <TouchableOpacity
        className="absolute bottom-6 right-6 w-14 h-14 bg-blue-500 dark:bg-blue-600 rounded-full items-center justify-center shadow-lg"
        onPress={createNewUser}>
        <Ionicons name="add" size={24} color="#ffffff" />
      </TouchableOpacity> */}
    </View>
  );
};

export default UsersScreen;
