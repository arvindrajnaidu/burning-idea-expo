import React, {useState, createContext} from 'react';
import ConversationsScreen from './Conversations.jsx';
import ThreadDetails from './ThreadDetails.jsx';
import {useFirebase} from '../providers/FirebaseProvider.js';
import CommunityProvider from '../providers/CommunityProvider';
import {View} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {SafeAreaView} from 'react-native-safe-area-context';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
// const TabStack = createStackNavigator();
import FontAwesome from 'react-native-vector-icons/FontAwesome.js';

import SettingsScreen from './Settings.jsx';
import AppTypeSelect from './AppTypeSelection.jsx';
import ExcalidrawScreen from './Excalidraw.jsx';
import AuthScreen from './Auth.jsx';
import VendorAPIScreen from './VendorAPIs.jsx';
import TestRunnerScreen from './TestRunner.jsx';
import DBScreen from './DBScreen.jsx';
import TabsScreen from './Tabs.jsx';
import ProfileScreen from './screens/ProfileScreen.jsx';
import CommunityThreadsScreen from './CommunityThreads.jsx';
import Threads from './Threads.jsx';

const TabStack = createBottomTabNavigator();
const ComponentStack = createStackNavigator();
const ThreadsTabNavigator = createBottomTabNavigator();

// Wrap the CommunityThreadsScreen with the CommunityProvider
const CommunityThreadsScreenWrapper = () => {
  return (
    <CommunityProvider>
      <CommunityThreadsScreen />
    </CommunityProvider>
  );
};

// Create a tab navigator for Threads and CommunityThreads
const ThreadsTabScreen = () => {
  return (
    <SafeAreaView className="flex-1 m-2 bg-white">
      <ThreadsTabNavigator.Navigator
        screenOptions={({route}) => ({
          tabBarIcon: ({focused, color, size}) => {
            let iconName;
            if (route.name === 'MyThreads') {
              iconName = 'list';
            } else if (route.name === 'Community') {
              iconName = 'users';
            }
            return <FontAwesome name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: 'gray',
          headerShown: false,
          tabBarStyle: {
            backgroundColor: 'transparent',
            borderTopWidth: 0,
            elevation: 0,
            shadowOpacity: 0,
          },
          tabBarBackground: () => (
            <View style={{flex: 1, backgroundColor: 'transparent'}} />
          ),
        })}>
        <ThreadsTabNavigator.Screen 
          name="MyThreads" 
          component={Threads}
          options={{title: 'My Threads'}}
        />
        <ThreadsTabNavigator.Screen 
          name="Community" 
          component={CommunityThreadsScreenWrapper}
          options={{title: 'Community'}}
        />
      </ThreadsTabNavigator.Navigator>
    </SafeAreaView>
  );
};

const AppTabsScreen = () => {
  return (
    <GestureHandlerRootView className="flex-1">
      <TabStack.Navigator name={'TabStack'} headerShown={false}>
        <TabStack.Screen
          name="Components"
          component={ConversationsScreen}
          options={{
            headerShown: false,
            tabBarLabel: 'Components',
            title: 'Components',
            tabBarIcon: ({color, size}) => (
              <FontAwesome name="home" color={color} size={size} />
            ),
          }}
        />
        <TabStack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            headerShown: false,
            tabBarLabel: 'Settings',
            title: 'Settings',
            tabBarIcon: ({color, size}) => (
              <FontAwesome name="cog" color={color} size={size} />
            ),
          }}
        />
      </TabStack.Navigator>
    </GestureHandlerRootView>
  );
};

const ComponentsScreen = () => {  
  return (
    <ComponentStack.Navigator name={'ComponentStack'} headerShown={false}>
      <ComponentStack.Screen
        name="AppTabs"
        component={ThreadsTabScreen}
        options={{
          headerShown: false,
        }}
      />
      <ComponentStack.Screen
        name="AppTypeSelect"
        component={AppTypeSelect}
        options={{
          headerShown: false,
          gestureEnabled: true,
          swipeEnabled: true,
          animationEnabled: true,
        }}
      />
      <ComponentStack.Screen
        name="Dev"
        component={TabsScreen}
        options={{
          headerShown: false,
        }}
      />
      <ComponentStack.Screen
        name="ThreadDetails"
        component={ThreadDetails}
        options={{
          headerShown: false,
        }}
      />
      <ComponentStack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          headerShown: false,
        }}
      />
      <ComponentStack.Screen
        name="Auth"
        component={AuthScreen}
        options={{
          headerShown: false,
          presentation: 'modal',
        }}
      />
      <ComponentStack.Screen
        name="Excalidraw"
        component={ExcalidrawScreen}
        options={{
          headerShown: false,
          presentation: 'modal',
        }}
      />
      <ComponentStack.Screen
        name="Database"
        component={DBScreen}
        options={{
          headerShown: false,
          presentation: 'modal',
        }}
      />
      <ComponentStack.Screen
        name="VendorAPI"
        component={VendorAPIScreen}
        options={{
          headerShown: false,
          presentation: 'modal',
        }}
      />
      <ComponentStack.Screen
        name="Tests"
        component={TestRunnerScreen}
        options={{
          headerShown: false,
          presentation: 'modal',
        }}
      />
    </ComponentStack.Navigator>
  );
};

// const ComponentsScreen = () => {
//   return (
//     <ComponentStack.Navigator name={'ComponentStack'} headerShown={false}>
//       <ComponentStack.Screen
//         name="AppTabs"
//         component={ForceDirectedGraph}
//         options={{
//           headerShown: false,
//         }}
//       />
//       <ComponentStack.Screen
//         name="Details"
//         component={DetailsScreen}
//         options={{
//           headerShown: false,
//           presentation: 'modal',
//         }}
        
//       />
      
//     </ComponentStack.Navigator>
//   );
// };

const UI = () => {
  const {user} = useFirebase();
  if (!user) {
    return null;
  }  
  return <ComponentsScreen />;
};

export default UI;
