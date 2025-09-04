import React, {useRef, useMemo, useState, useEffect} from 'react';
import {
  View,
  TouchableOpacity,
} from 'react-native';
import BottomSheet from '@gorhom/bottom-sheet';
import Ionicons from '@expo/vector-icons/Ionicons';

const SendIcon = () => <Ionicons name="send" size={20} color="white" />;

const SimpleBottomSheet = ({onExpandButtonPress}) => {
  const snapPoints = useMemo(() => ['15%', '80%'], []);

  return (
    <BottomSheet
      snapPoints={snapPoints}
      backgroundStyle={{backgroundColor: '#f3e8ff'}}>
        
      <View className="flex-row m-2">
        <TouchableOpacity
          className="w-12 h-12 mx-1 items-center justify-center rounded-[40px] bg-orange-500"
          variant=""
          onPress={() => {
            onExpandButtonPress();
          }}>
          <SendIcon />
        </TouchableOpacity>
      </View>
    </BottomSheet>
  );
};

export default SimpleBottomSheet;
