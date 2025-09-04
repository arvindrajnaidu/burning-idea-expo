import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  Image,
} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {SafeAreaView} from 'react-native-safe-area-context';
import BackHeader from '../BackHeader';

const ProfileScreen = () => {
  // State for toggle switches
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [biometricAuth, setBiometricAuth] = useState(true);

  // Mock user data
  const user = {
    name: 'Alex Johnson',
    email: 'alex.johnson@example.com',
    avatarUrl: 'https://i.pravatar.cc/150?img=68',
    role: 'Administrator',
    subscription: {
      plan: 'Enterprise',
      status: 'Active',
      renewalDate: 'April 15, 2025',
      features: [
        'Unlimited API calls',
        'Advanced Analytics',
        'Priority Support',
        '24/7 Monitoring',
      ],
    },
  };

  // Settings sections data
  const settingsSections = [
    {
      title: 'Account',
      items: [
        {
          id: 'profile',
          icon: 'person-circle',
          label: 'Edit Profile',
          type: 'link',
        },
        {id: 'password', icon: 'key', label: 'Change Password', type: 'link'},
        {id: 'payment', icon: 'card', label: 'Payment Methods', type: 'link'},
        {
          id: 'notifications',
          icon: 'notifications',
          label: 'Notifications',
          type: 'toggle',
          value: notifications,
          onToggle: setNotifications,
        },
      ],
    },
    {
      title: 'Preferences',
      items: [
        {
          id: 'appearance',
          icon: 'moon',
          label: 'Dark Mode',
          type: 'toggle',
          value: darkMode,
          onToggle: setDarkMode,
        },
        {
          id: 'language',
          icon: 'globe',
          label: 'Language',
          type: 'link',
          value: 'English',
        },
        {
          id: 'timezone',
          icon: 'time',
          label: 'Timezone',
          type: 'link',
          value: 'UTC-7',
        },
      ],
    },
    {
      title: 'Security',
      items: [
        {
          id: 'biometric',
          icon: 'finger-print',
          label: 'Biometric Authentication',
          type: 'toggle',
          value: biometricAuth,
          onToggle: setBiometricAuth,
        },
        {
          id: 'twoFactor',
          icon: 'shield-checkmark',
          label: 'Two-Factor Authentication',
          type: 'link',
        },
        {
          id: 'sessions',
          icon: 'desktop',
          label: 'Active Sessions',
          type: 'link',
          value: '3 devices',
        },
      ],
    },
  ];

  // Render setting item based on type
  const renderSettingItem = item => {
    return (
      <TouchableOpacity
        key={item.id}
        className="flex-row items-center py-3 px-4 border-b border-gray-200 dark:border-gray-700"
        onPress={() =>
          item.type === 'link' ? console.log(`Navigate to ${item.label}`) : null
        }>
        <Ionicons
          name={`${item.icon}-outline`}
          size={22}
          color="#6b7280"
          className="mr-3"
        />

        <View className="flex-1 mx-2">
          <Text className="text-gray-800 dark:text-white font-medium">
            {item.label}
          </Text>
          {item.value && item.type === 'link' && (
            <Text className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {item.value}
            </Text>
          )}
        </View>

        {item.type === 'toggle' ? (
          <Switch
            trackColor={{false: '#d1d5db', true: '#3b82f6'}}
            thumbColor="#ffffff"
            ios_backgroundColor="#d1d5db"
            onValueChange={item.onToggle}
            value={item.value}
          />
        ) : (
          <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <BackHeader />
      <View className="flex-1 bg-white">
        {/* Header */}
        <View className="px-4 pt-4 pb-2 bg-white dark:bg-gray-800 mb-2">
          <Text className="text-2xl font-bold text-gray-900 dark:text-white">
            Profile
          </Text>
          <Text className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Manage your account and preferences
          </Text>
        </View>

        <ScrollView className="flex-1">
          {/* User Profile Card */}
          <View className="mx-4 my-4 dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
            <View className="p-4 flex-row items-center">
              <Image
                source={{uri: user.avatarUrl}}
                className="w-16 h-16 rounded-full mr-4"
              />
              <View className="flex-1">
                <Text className="text-lg font-semibold text-gray-900 dark:text-white">
                  {user.name}
                </Text>
                <Text className="text-sm text-gray-500 dark:text-gray-400">
                  {user.email}
                </Text>
                <View className="flex-row items-center mt-1">
                  <View className="bg-blue-100 dark:bg-blue-900 rounded-full px-2 py-0.5 mr-2">
                    <Text className="text-xs text-blue-800 dark:text-blue-200">
                      {user.role}
                    </Text>
                  </View>
                </View>
              </View>
              <TouchableOpacity
                className="p-2"
                onPress={() => console.log('Edit profile')}>
                <Ionicons name="pencil-outline" size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Subscription Plan Card */}
          <View className="mx-4 dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
            <View className="bg-gradient-to-r from-blue-500 to-indigo-600 p-4">
              <Text className="text-white text-lg font-semibold">
                {user.subscription.plan} Plan
              </Text>
              <View className="flex-row items-center mt-1">
                <View className="bg-green-100 rounded-full px-2 py-0.5">
                  <Text className="text-xs text-green-800">
                    {user.subscription.status}
                  </Text>
                </View>
                <Text className="text-xs text-white ml-2">
                  Renews on {user.subscription.renewalDate}
                </Text>
              </View>
            </View>

            <View className="p-4">
              <Text className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
                Plan Features
              </Text>
              {user.subscription.features.map((feature, index) => (
                <View key={index} className="flex-row items-center mb-1">
                  <Ionicons
                    name="checkmark-circle"
                    size={16}
                    color="#10b981"
                    className="mr-2"
                  />
                  <Text className="text-sm text-gray-600 dark:text-gray-400">
                    {feature}
                  </Text>
                </View>
              ))}
              <View className="flex-row justify-center items-center mt-4">
                <TouchableOpacity
                  className="mt-3 bg-blue-50 dark:bg-blue-900 rounded-lg py-2 px-4 self-start"
                  onPress={() => console.log('Manage subscription')}>
                  <Text className="text-blue-600 dark:text-blue-200 text-sm font-medium">
                    Manage Subscription
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Settings Sections */}
          {settingsSections.map(section => (
            <View
              key={section.title}
              className="mx-4 my-4 bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
              <View className="px-4 py-2 bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                <Text className="font-medium text-lg text-gray-700 dark:text-gray-300">
                  {section.title}
                </Text>
              </View>
              {section.items.map(renderSettingItem)}
            </View>
          ))}

          {/* Logout Button */}
          <TouchableOpacity
            className="mx-4 my-4 bg-red-50 dark:bg-red-900 rounded-lg py-3 flex-row justify-center items-center"
            onPress={() => console.log('Logout')}>
            <Ionicons
              name="log-out-outline"
              size={20}
              color="#ef4444"
              className="mr-2"
            />
            <Text className="text-red-600 dark:text-red-200 font-medium">
              Logout
            </Text>
          </TouchableOpacity>

          {/* App Version */}
          <View className="items-center py-6">
            <Text className="text-xs text-gray-400 dark:text-gray-500">
              App Version 1.0.3
            </Text>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default ProfileScreen;
