import React, { useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import {NavigationContainer} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Ionicons} from '@expo/vector-icons';

import TicketsScreen from './screens/TicketsScreen';
import ProductScreen from './screens/ProductScreen';
// import ProfileScreen from './screens/ProfileScreen';
// NativeWind setup
import {useColorScheme} from 'nativewind';
import BackHeader from './BackHeader';
import {TicketsProviderWithQueryClient} from '../providers/TicketsProvider';
import {useAssistant} from '../providers/AssistantProvider';
import {useUser} from '../providers/UserProvider';
import AppUsersWithQueryClient from '../providers/AppUsersProvider';

// Create a Tab Navigator
const Tab = createBottomTabNavigator();

const getModalOptions = () => {
  return {
    presentation: 'modal',
    headerShown: false,
    cardStyle: {backgroundColor: 'transparent'},
    cardOverlayEnabled: true,
    cardStyleInterpolator: ({current: {progress}}) => ({
      cardStyle: {
        transform: [
          {
            translateY: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [Dimensions.get('window').height, 0],
            }),
          },
        ],
      },
      overlayStyle: {
        opacity: progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, 0.5],
        }),
        backgroundColor: '#000',
      },
    }),
  };
};

// Main App Component
const App = () => {
  const {colorScheme} = useColorScheme();
  const isDark = colorScheme === 'dark';

  useEffect(() => {
    console.log('App mounted');
  }, []);
  return (
    <TicketsProviderWithQueryClient>
      <AppUsersWithQueryClient>
        <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
          <BackHeader />
          <NavigationContainer independent={true}>
            <Tab.Navigator
              screenOptions={({route}) => ({
                tabBarIcon: ({focused, color, size}) => {
                  let iconName;

                  if (route.name === 'Tasks') {
                    iconName = focused ? 'list' : 'list-outline';
                  } else if (route.name === 'Product') {
                    iconName = focused ? 'cube' : 'cube-outline';
                  } else if (route.name === 'Profile') {
                    iconName = focused ? 'person' : 'person-outline';
                  }

                  return <Ionicons name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: isDark ? '#60a5fa' : '#3b82f6',
                tabBarInactiveTintColor: isDark ? '#9ca3af' : '#6b7280',
                tabBarStyle: {
                  backgroundColor: isDark ? '#1f2937' : '#ffffff',
                  borderTopColor: isDark ? '#374151' : '#e5e7eb',
                },
                headerShown: false,
              })}>
              <Tab.Screen name="Tasks" component={TicketsScreen} />
              <Tab.Screen name="Product" component={ProductScreen} />
              {/* <Tab.Screen name="Notifications" component={NotificationsScreen} /> */}
              {/* <Tab.Screen name="Profile" component={ProfileScreen} /> */}
            </Tab.Navigator>
          </NavigationContainer>
        </SafeAreaView>
      </AppUsersWithQueryClient>
    </TicketsProviderWithQueryClient>
  );
};

export default App;
