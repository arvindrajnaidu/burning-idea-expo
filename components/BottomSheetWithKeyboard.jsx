import React, {useRef, useMemo, useState, useEffect, useCallback} from 'react';
import {View, TouchableOpacity, Keyboard, Linking} from 'react-native';
import ControlPanel from './ControlPanel.jsx';
import BottomSheet, {BottomSheetTextInput} from '@gorhom/bottom-sheet';
import Ionicons from '@expo/vector-icons/Ionicons';
import {useAssistant} from '../providers/AssistantProvider.js';
import {ActivityIndicator} from 'react-native-paper';
import {useDev} from '../providers/DevProvider.js';
import useVoiceRecognition from '../hooks/use-voice-recognition.js';
import tailwindConfig from "../../tailwind.config.js";
import colors from 'tailwindcss/colors';
import {
  Waveform,
  UpdateFrequency,
  useAudioPermission,
  PermissionStatus,
} from '@simform_solutions/react-native-audio-waveform';
import APISelector from './APISelector.jsx';

// const SendIcon = () => <Ionicons name="send" size={24} color="white" />;
const SendIcon = () => (
  <Ionicons name="arrow-up-sharp" size={24} color="white" />
);
const MicIcon = ({color}) => (
  <Ionicons name="mic-outline" size={24} color="white" />
);

const TextInput = ({
  color,
  placeholderTextColor,
  setInputMode,
  submitText,
  isBusy,
}) => {
  const [text, setText] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const handlePress = useCallback(async () => {
    if (text.length === 0) {
      // Voice mode
      setInputMode('voice');
    } else {
      submitText(text);
      setText('');
      Keyboard.dismiss();
    }
  });

  let icon = <MicIcon />;

  if (isBusy) {
    icon = <ActivityIndicator size="small" color="white" />;
  } else if (text.length > 0) {
    icon = <SendIcon size="small" color="white" />;
  }
  
  const buttonColor = 'bg-buttonSuccessBg';

  return (
    <View>
      <View className="flex-row mt-2 mb-4 items-center">
        <View className="flex-1 height-50 px-2">
          <BottomSheetTextInput
            style={{
              fontSize: 16,
            }}
            editable={!isBusy}
            placeholder={'Type here ...'}
            placeholderTextColor={placeholderTextColor}
            onBlur={() => {
              console.log('onBlur');
            }}
            autoFocus={false}
            onChangeText={setText} // Simplified onChangeText
            value={text}
            multiline={true}
          />
        </View>
        <TouchableOpacity
          className={`w-10 h-10 mx-1 items-center justify-center rounded-[50px] ${buttonColor}`}
          disabled={isBusy}
          onPress={handlePress}>
          {icon}
        </TouchableOpacity>
      </View>
      <ControlPanel />
      {
        isExpanded && (<APISelector onAPISelect={() => setInputMode('keypad')} />)
      }
    </View>
  );
};

const VoiceInput = ({submitRecording, onTimeout, isBusy}) => {
  // const [setRecordingStatus] = useState(false);
  const { checkHasAudioRecorderPermission, getAudioRecorderPermission } =
    useAudioPermission();
  const ref = useRef(null);

  const startRecording = () => {
    ref.current
      ?.startRecord({
        updateFrequency: UpdateFrequency.high,
      })
      .then(() => {})
      .catch(() => {});
  };
  
  const handleAudioStart = async () => {
    const hasPermission = await checkHasAudioRecorderPermission();
    if (hasPermission === PermissionStatus.granted) {
      currentPlayingRef = ref;
      startRecording();
    } else if (hasPermission === PermissionStatus.undetermined) {
      const permissionStatus = await getAudioRecorderPermission();
      if (permissionStatus === PermissionStatus.granted) {
        currentPlayingRef = ref;
        startRecording();
      }
    } else {
      Linking.openSettings();
    }
    if (ref.current) {
      ref.current.startRecord({
        updateFrequency: UpdateFrequency.high,
      });
    }
  }

  useEffect(() => {    
    handleAudioStart();
    const stopRecording = async () => {
      if (!ref.current) {
        return;
      }
      try {
        await ref.current.stopRecord();
        console.log('Recording stopped.');
      } catch (error) {
        console.error('Error stopping recording:', error);
      }
    };

    const timeout = setTimeout(() => {
      stopRecording().then(onTimeout);
    }, 30000);

    return () => {
      timeout && clearTimeout(timeout);
      if (ref.current) {
        console.log('Stopping recording. Unmounting.');
        stopRecording();
      }
    };
  }, []);

  const handleWaveFormData = useCallback(waveFormData => {
    // console.log(waveFormData, '<<< waveFormData');
  });

  const handlePress = useCallback(async () => {
    const recordingURI = await ref.current.stopRecord();
    submitRecording(recordingURI);
  });

  let icon = <SendIcon size="small" color="white" />;

  return (
    <View>
      <View className="flex-row mt-2 mb-4 items-center">
        <View className="flex-1 height-50 px-2 items-center">
          <Waveform
            mode="live"
            ref={ref}
            candleSpace={2}
            candleWidth={4}
            timeInterval={1000}
            // updateFrequency={UpdateFrequency.high}
            // candleHeightScale={8}
            // onRecorderStateChange={setRecordingStatus}
            waveColor={colors.orange['500']}
            onCurrentRecordingWaveformData={handleWaveFormData}
          />
        </View>
        <TouchableOpacity
          className={`w-10 h-10 mx-1 items-center justify-center rounded-[50px] bg-ideaDanger`}
          disabled={isBusy}
          onPress={handlePress}>
          {icon}
        </TouchableOpacity>
      </View>
      {/* <ControlPanel /> */}
    </View>
  );
};

const BottomSheetWithKeyboard = () => {
  const snapPoints = useMemo(() => ['18%'], []);
  const {inputMode, setInputMode} = useDev();
  const {currentThread, acceptStory} = useAssistant();
  const {getTranscription, deleteRecordingFile} = useVoiceRecognition();
  const [isBusy, setIsBusy] = useState(currentThread.status === 'CODING');

  const submitRecording = useCallback(async recordingURI => {
    setInputMode('keypad');
    setIsBusy(true);
    const text = await getTranscription(recordingURI);
    console.log('Transcribed text:', text);
    await acceptStory(text);
    await deleteRecordingFile(recordingURI);
    // setIsBusy(false);
  });

  const submitText = useCallback(async text => {
    setIsBusy(true);
    await acceptStory(text);
    // setIsBusy(false);
  });

  useEffect(() => {
    if (
      currentThread.status === 'CODING' ||
      currentThread.status === 'SUBMITTED'
    ) {
      setIsBusy(true);
    } else {
      setIsBusy(false);
    }
  }, [currentThread.status]);

  if (inputMode === 'voice') {
    return (
      <BottomSheet
        snapPoints={snapPoints}
        keyboardBlurBehavior="restore"
        index={0}
        handleComponent={() => null}
        backgroundStyle={{backgroundColor: tailwindConfig.theme.extend.colors.ideaSurface}}>
        <View className="m-2">
          <VoiceInput
            color={colors.white}
            placeholderTextColor={tailwindConfig.theme.extend.colors.ideaSubText}
            submitRecording={submitRecording}
            isBusy={isBusy}
            onTimeout={() => setInputMode('keypad')}
          />
        </View>
      </BottomSheet>
    );
  } else {
    return (
      <BottomSheet
        snapPoints={snapPoints}
        keyboardBlurBehavior="restore"
        index={0}
        // ref={sheetRef}
        handleComponent={() => null}
        backgroundStyle={{backgroundColor: tailwindConfig.theme.extend.colors.ideaSurface}}>
        <View className="m-2 justify-end">
          {/* <View className="flex-1"></View> */}
          <TextInput
            color={colors.white}
            placeholderTextColor={tailwindConfig.theme.extend.colors.ideaSubText}
            submitText={submitText}
            isBusy={isBusy}
            setInputMode={setInputMode}
          />
        </View>
      </BottomSheet>
    );
  }
};

export default BottomSheetWithKeyboard;
