import {useState} from 'react';
import {View, TouchableOpacity, Share} from 'react-native';
import useVoiceRecognition from '../hooks/use-voice-recognition';
import {Audio} from 'expo-av';
import * as FileSystem from 'expo-file-system';
import {useAssistant} from '../providers/AssistantProvider';
import {useNavigation} from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import colors from 'tailwindcss/colors';
// import { useBottomSheet } from '@gorhom/bottom-sheet';
import {useDev} from '../providers/DevProvider';
import {Text} from 'react-native-paper';
import {useConfig} from '../providers/ConfigProvider';

const CopyIcon = ({color}) => (
  <Ionicons name="copy-outline" size={24} color={color} />
);
const VersionsIcon = ({color}) => (
  <Ionicons name="git-merge-outline" size={24} color={color} />
);
const ShareIcon = ({color}) => (
  <Ionicons name="share-outline" size={24} color={color} />
);
const CredsIcon = ({color}) => (
  <Ionicons name="settings-outline" size={24} color={color} />
);
const SplitIcon = ({color}) => (
  <Ionicons name="layers-outline" size={24} color={color} />
);
const UndoIcon = ({color}) => (
  <Ionicons name="arrow-undo-outline" size={24} color={color} />
);

const TestIcon = ({color}) => (
  <Ionicons name="search-outline" size={24} color={color} />
);

const SectionsIcon = ({color}) => (
  <Ionicons name="layers-outline" size={24} color={color} />
);
const MicIcon = ({color}) => <Ionicons name="mic" size={24} color={color} />;
const Keypadcon = ({color}) => (
  <Ionicons name="keypad-outline" size={24} color={color} />
);

const DBIcon = ({color}) => <Ionicons name="server-outline" size={24} color={color} />;

const BrushIcon = ({color}) => (
  <Ionicons name="brush-outline" size={24} color={color} />
);
const SendIcon = ({color}) => <Ionicons name="send" size={24} color={color} />;

const playMp3 = audioData => {
  return new Promise((resolve, reject) => {
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const audioUri = `${FileSystem.cacheDirectory}tempAudio.mp3`;
        await FileSystem.writeAsStringAsync(audioUri, reader.result, {
          encoding: FileSystem.EncodingType.Base64,
        });
        const {sound} = await Audio.Sound.createAsync({uri: audioUri});
        await sound.playAsync();
        return resolve();
      };
      reader.readAsDataURL(audioData);
    } catch (e) {
      console.log(e, '<<< Error');
      return reject(e);
    }
  });
};

const CredsButton = () => {
  const navigation = useNavigation();
  return (
    <TouchableOpacity
      className={`p-0 items-center justify-center w-10 mx-2`}
      mode="outline"
      // disabled={areButtonsDisabled}
      onPress={async () => {
        navigation.navigate('VendorAPI');
      }}>
      <CredsIcon color={colors.blue['400']} />
      <Text className="text-xs mt-1 text-ideaSubText">Creds</Text>
    </TouchableOpacity>
  );
};

export default function ControlPanel() {
  const {cloneThread, currentThread, revertLastChange, isDev} = useAssistant();
  const navigation = useNavigation();
  const areButtonsDisabled = false; // !currentThread.code && !currentThread.serverCode;
  const isDrawingEnabled = currentThread.type === 'general';
  const areTestsEnabled = !!currentThread.testCode;
  const isDBEnabled = currentThread.type === 'api';

  const {appDomain} = useConfig();

  // console.log(currentThread.testCode, '<<< testCode');
  return (
    <View className="flex-row justify-center">
      {/* <TouchableOpacity
        className={`p-0 items-center justify-center w-10 mx-2`}
        mode="outline"
        disabled={areButtonsDisabled}
        onPress={async () => {
          cloneThread();
        }}>
        <CopyIcon
          color={areButtonsDisabled ? colors.gray['400'] : colors.blue['400']}
        />
        <Text className="text-xs mt-1 text-ideaSubText">Clone</Text>
      </TouchableOpacity> */}
      {/* {isDrawingEnabled && (
        <TouchableOpacity
          className={`p-0 items-center justify-center w-10 mx-2`}
          disabled={!isDrawingEnabled}
          onPress={() => {
            navigation.navigate('Excalidraw');
          }}>
          <BrushIcon
            color={!isDrawingEnabled ? colors.gray['400'] : colors.blue['400']}
          />
          <Text className="text-xs mt-1 text-ideaSubText">Draw</Text>
        </TouchableOpacity>
      )} */}
      {areTestsEnabled && (
        <TouchableOpacity
          className={`p-0 items-center justify-center w-10 mx-2`}
          disabled={!currentThread.testCode}
          onPress={() => {
            navigation.navigate('Tests');
          }}>
          <TestIcon color={colors.blue['400']} />
          <Text className="text-xs mt-1 text-ideaSubText">Test</Text>
        </TouchableOpacity>
      )}
      {/* {isDBEnabled && (
        <TouchableOpacity
          className={`p-0 items-center justify-center w-10 mx-2`}
          onPress={() => {
            navigation.navigate('Database');
          }}>
          <DBIcon color={colors.blue['400']} />
          <Text className="text-xs mt-1 text-ideaSubText">Data</Text>
        </TouchableOpacity>
      )} */}

      {/* <TouchableOpacity
        className={`mx-4 p-0 items-center justify-center`}
        mode="outline"
        onPress={async () => {
          
        }}>
        <VersionsIcon color={colors.blue['400']} />
      </TouchableOpacity> */}
      <TouchableOpacity
        className={`p-0 items-center justify-center w-10 mx-2`}
        mode="outline"
        disabled={areButtonsDisabled}
        onPress={async () => {
          try {
            const fileName =
              currentThread.type === 'api' ? 'docs.html' : 'index.html';
            const result = await Share.share({
              message: `${appDomain}/app/${currentThread.shortId}/${fileName}`,
            });
            if (result.action === Share.sharedAction) {
              if (result.activityType) {
                // shared with activity type of result.activityType
              } else {
                // shared
              }
            } else if (result.action === Share.dismissedAction) {
              // dismissed
            }
          } catch (error) {
            Alert.alert(error.message);
          }
        }}>
        <ShareIcon
          color={areButtonsDisabled ? colors.gray['400'] : colors.blue['400']}
        />
        <Text className="text-xs mt-1 text-ideaSubText">Share</Text>
      </TouchableOpacity>
      <TouchableOpacity
        className={`p-0 items-center justify-center w-10 mx-2`}
        mode="outline"
        disabled={areButtonsDisabled}
        onPress={async () => {
          // cloneThread();
        }}>
        <CopyIcon
          color={areButtonsDisabled ? colors.gray['400'] : colors.blue['400']}
        />
        <Text className="text-xs mt-1 text-ideaSubText">Doc</Text>
      </TouchableOpacity>
      {/* <TouchableOpacity
        className={`p-0 items-center justify-center w-10 mx-2`}
        mode="outline"
        disabled={areButtonsDisabled}
        onPress={async () => {
          revertLastChange();
        }}>
        <UndoIcon
          color={areButtonsDisabled ? colors.gray['400'] : colors.blue['400']}
        />
        <Text className="text-xs mt-1 text-ideaSubText">Undo</Text>
      </TouchableOpacity> */}
      {/* <TouchableOpacity
          className={`p-0 items-center justify-center`}
          mode="outline"
          onPress={async () => {}}>
          <SectionsIcon color={colors.blue['400']} />
        </TouchableOpacity> */}
      
      {currentThread.type === 'api' ? <CredsButton /> : null}
    </View>
  );
}
