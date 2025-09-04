// First, let's create the main navigation structure
// App.js or your main navigation file
import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import EndpointsScreen from './EndpointsScreen';
import CategoryDetailsScreen from './CategoryDetails';
import {Dimensions} from 'react-native';
import DocsScreen from './DocsScreen';
import AppUsersScreen from './AppUsersScreen';
import EnvVariablesScreen from './EnvVariablesScreen';
import SecretsProviderWithQueryClient from '../../../providers/SecretsProvider';
import TestsScreen from './TestsScreen';
// import PRDScreen from '../PRDScreen';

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

function ProductNavigator() {
  return (
    <SecretsProviderWithQueryClient>
      <NavigationContainer independent={true}>
        <Stack.Navigator>
          <Stack.Screen
            name="Endpoints"
            component={EndpointsScreen}
            options={{headerShown: false}}
          />
          <Stack.Screen
            name="Docs"
            component={DocsScreen}
            options={getModalOptions()}
          />
          <Stack.Screen
            name="AppUsers"
            component={AppUsersScreen}
            options={getModalOptions()}
          />
          <Stack.Screen
            name="CategoryDetails"
            component={CategoryDetailsScreen}
            options={getModalOptions()}
          />
          <Stack.Screen
            name="Tests"
            component={TestsScreen}
            options={getModalOptions()}
          />
          <Stack.Screen
            name="Secrets"
            component={EnvVariablesScreen}
            options={getModalOptions()}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SecretsProviderWithQueryClient>
  );
}

export default ProductNavigator;
