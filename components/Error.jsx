import React, {useContext, useEffect} from 'react';
import {View, Button, Text} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

const ErrorView = props => {
  return (
    <SafeAreaView>
      <View>
        <Text>{'An error occured'}</Text>
      </View>
    </SafeAreaView>
  );
};

export default ErrorView;
