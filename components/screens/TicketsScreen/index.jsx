// First, let's create the main navigation structure
// App.js or your main navigation file
import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {Dimensions} from 'react-native';
// import PRDScreen from './PRDScreen';
import TasksScreen from './TicketsScreen';
import TicketCreationScreen from './TicketCreationScreen';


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
    <NavigationContainer independent={true}>
      <Stack.Navigator>
        <Stack.Screen
          name="Tasks"
          component={TasksScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="TicketCreate"
          component={TicketCreationScreen}
          options={getModalOptions()}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default ProductNavigator;
