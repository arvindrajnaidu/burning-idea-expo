import React, {
  useContext,
  useEffect,
} from 'react';
import {
  View,
  Text,
  
  InteractionManager,
  
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import colors from 'tailwindcss/colors';
import {ActivityIndicator} from 'react-native-paper';
// import ErrorView from './Error.jsx';
import {AssistantContext} from '../providers/AssistantProvider.js';

import {IconButton, Button} from 'react-native-paper';
import Ionicons from '@expo/vector-icons/Ionicons';
import {useNavigation} from '@react-navigation/native';

import DeveloperOutputView from './DeveloperOutputView.jsx';
import DeveloperWebView from './DeveloperWebView.jsx';
import DeveloperAPIView from './DeveloperAPIView.jsx';
// import AdScreen from './AdScreen.jsx';

import {useFirebase} from '../providers/FirebaseProvider.js';
import DevHeader from './DevHeader.jsx';
import Welcome from './Welcome.jsx';
import BottomSheet, {BottomSheetView} from '@gorhom/bottom-sheet';

import {useBuilder} from '../providers/BuildProvider.js';
// import HelloWorld from './HelloWorld.js';
import BottomSheetWithKeyboard from './BottomSheetWithKeyboard.jsx';
import DevProvider, {useDev} from '../providers/DevProvider.js';
// import useAd from '../hooks/use-ad.js';
import tailwindConfig from '../../tailwind.config.js';
import CodingIndicator from './CodingIndicator.jsx';

const Chevron = ({color}) => (
  <Ionicons name="chevron-back" size={20} color={color} />
);
const FullScreenIcon = ({color}) => (
  <Ionicons name="expand-outline" size={20} color={color} />
);
const Close = ({color}) => (
  <Ionicons name="close-outline" size={24} color={color} />
);

const DevHeaderBar = () => {
  const navigation = useNavigation();
  const {setIsPreviewing} = useDev();

  return (
    <View className="flex-row">
      <View className="flex-1">
        <IconButton
          icon={() => (
            <Chevron color={tailwindConfig.theme.extend.colors.ideaText} />
          )}
          size={20}
          onPress={() => {
            navigation.goBack();
          }}
        />
      </View>
      <View className="items-center justify-center">
        <DevHeader />
      </View>
      <View className="flex-1 justify-end flex-row">
        <IconButton
          icon={() => (
            <FullScreenIcon
              color={tailwindConfig.theme.extend.colors.ideaText}
            />
          )}
          size={20}
          onPress={() => {
            setIsPreviewing(true);
          }}
        />
      </View>
    </View>
  );
};

const PreviewingHeaderBar = ({setIsPreviewing}) => {
  return (
    <View className="flex-row">
      <View className="flex-1"></View>
      <View className="items-center justify-center"></View>
      <View className="flex-1 justify-end flex-row">
        <IconButton
          icon={() => (
            <Close color={tailwindConfig.theme.extend.colors.ideaText} />
          )}
          size={20}
          onPress={() => {
            setIsPreviewing(false);
          }}
        />
      </View>
    </View>
  );
};

const LowerPanel = () => {
  const {isPreviewing} = useDev();
  if (isPreviewing) {
    return null;
  } else {
    return <BottomSheetWithKeyboard />;
  }
};

const HeaderBar = () => {
  const {isPreviewing, setIsPreviewing} = useDev();
  if (isPreviewing) {
    return <PreviewingHeaderBar setIsPreviewing={setIsPreviewing} />;
  } else {
    return <DevHeaderBar />;
  }
};

const StatusScreen = ({currentThread}) => {
  const displayStatus = currentThread.status || 'READY';
  const {isRecording} = useDev();
  const spinnerColor = isRecording ? colors.red : colors.white;

  return (
    <View className=" flex-row h-10 rounded-xl mx-4 my-1 items-center justify-center">
      {isBusy && (
        <ActivityIndicator
          animating={true}
          color={spinnerColor}
          // className="flex-1 p-1"
        />
      )}
      {isRecording && <Text className="p-1 text-md">{`LISTENING`}</Text>}
      {!isRecording && (
        <Text className="p-1 text-md">{displayStatus.toUpperCase()}</Text>
      )}
    </View>
  );
};

const ErrorView = ({appError, acceptStory}) => {
  return (
    <View>
      <Text className="text-ideaText my-4 p-4 text-lg text-center">
        {'Oops! Something went wrong.'}
      </Text>
      <View className="bg-red-500 rounded-lg h-1/3 p-4 m-4">
        <Text className="text-ideaText">{`Error: ${appError}`}</Text>
      </View>
      <Button
        mode="contained"
        className="m-4"
        onPress={() => {
          acceptStory(
            `I am getting this error. Can you fix it? Error: ${appError}`,
            false,
          );
        }}>
        {'Fix this issue'}
      </Button>
    </View>
  );
};

const LoadingScreen = () => {
  return (
    <SafeAreaView className="flex-1 bg-ideaBg">
      <HeaderBar />
      <View className={`flex-1 p-4 items-center justify-center`}>
        <ActivityIndicator animating={true} color={colors.white} size={30} />
      </View>
    </SafeAreaView>
  );
};

const Dev = () => {
  const {currentThread, appError, acceptStory} = useContext(AssistantContext);

  // Means we have navigated to the screen
  const [isLoaded, setIsLoaded] = React.useState(true);
  const {user} = useFirebase();
  const {build} = useBuilder();
  // const {showAd, isLoaded : isAdLoaded} = useAd();

  const isCoding = currentThread.status === 'CODING';
  const shouldShowWelcome = isLoaded && currentThread.status === 'CREATED';
  const shouldShowError = isLoaded && !!currentThread.error && !isCoding;
  const goodToShowDev = !shouldShowWelcome && !shouldShowError && !isCoding;
  const hasSomethingToShow = isCoding || shouldShowWelcome || shouldShowError || goodToShowDev;
  // const shouldShowAd = isCoding && isAdLoaded;

  // console.log(shouldShowWelcome, shouldShowError, isCoding, goodToShowDev);

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(() => {
      if (!currentThread || !currentThread.code) {
        setIsLoaded(true);
        return;
      }
      console.log(
        'Rebuilding code...\n\n',
        user.uid,
        currentThread.shortId,
        currentThread.id,
        currentThread.code,
      );
      setIsLoaded(true);
    });

    return () => task.cancel();
  }, [currentThread.code]);

  // useEffect(() => {
  //   if (isCoding && isAdLoaded) {
  //     showAd();
  //   }
  // }, [isCoding, isAdLoaded])

  if (!isLoaded) {
    return <LoadingScreen />;
  }

  return (
    <SafeAreaView className="flex-1 bg-ideaBg">
      <HeaderBar />
      <TouchableWithoutFeedback
        className="flex-1"
        onPress={() => {
          Keyboard.dismiss();
        }}>
        <View className={`flex-1 bg-container`}>
          {shouldShowWelcome && <Welcome type={currentThread.type} />}
          {shouldShowError && (
            <ErrorView
              appError={currentThread.error}
              acceptStory={acceptStory}
            />
          )}
          {goodToShowDev && (
            <DeveloperWebView
              style={{width: '100%', height: '86%'}}
              type={currentThread.type}
              lastRunId={currentThread.lastRunId}
              bucketName={currentThread.bucket}
            />
          )}
          {isCoding ? <CodingIndicator /> : null}
          {!hasSomethingToShow ? <CodingIndicator /> : null}
        </View>
      </TouchableWithoutFeedback>
      <LowerPanel currentThread={currentThread} />
    </SafeAreaView>
  );
};

const DevelopmentEnv = props => {
  const {currentThread} = useContext(AssistantContext);

  if (!currentThread) {
    return null;
  }
  try {
    return (
      <DevProvider>
        <Dev {...props} />
      </DevProvider>
    );
  } catch (e) {
    console.error(e);
    return <ErrorView />;
  }
};

export default DevelopmentEnv;
