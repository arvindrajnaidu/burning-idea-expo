import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Image,
  Button,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
// import {Button} from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from '@expo/vector-icons/Ionicons';
import {useUser} from '../providers/UserProvider';
import {useFirebase} from '../providers/FirebaseProvider';

const Chevron = ({color}) => (
  <Ionicons name="chevron-back" size={22} color={color} />
);

const HeaderSection = ({keys, provider, providerName, onSubmit}) => {
  const [values, setValues] = useState({});

  useEffect(() => {
    const loadHeaders = async () => {
      try {
        const savedHeaders = await AsyncStorage.getItem(`creds-${provider}`);
        if (savedHeaders) {
          setValues(JSON.parse(savedHeaders));
        }
      } catch (error) {
        console.error('Failed to load headers:', error);
      }
    };
    loadHeaders();
  }, []);

  return (
    <View>
      <Text className="text-lg mb-4 mx-1">{providerName}</Text>
      <View className="mb-4">
        {keys.map((key, index) => (
          <TextInput
            className="m-1"
            key={index}
            placeholder={key}
            multiline={true}
            value={values[key]}
            onChangeText={text => {
              setValues({
                ...values,
                [key]: text,
              });
            }}
          />
        ))}
        <Button
          mode="contained"
          className={`m-1`}
          onPress={() => {
            onSubmit(values);
          }}>
          Save
        </Button>
      </View>
    </View>
  );
};

const GenericHeaderSection = ({user}) => {
  const [headers, setHeaders] = useState({});

  useEffect(() => {
    const loadHeaders = async () => {
      try {
        const savedHeaders = await AsyncStorage.getItem(`creds-generic`);
        if (savedHeaders) {
          setHeaders(JSON.parse(savedHeaders));
        }
      } catch (error) {
        console.error('Failed to load headers:', error);
      }
    };
    loadHeaders();
  }, []);

  // useEffect(() => {
  //   console.log('Headers:', headers);
  // }, [headers]);

  return (
    <View>
      {/* <Text className="text-lg mb-4 mx-1">{providerName}</Text> */}
      <View className="mb-4">
        {Object.keys(headers).map((key, index) => (
          <View className="m-2">
            <TextInput
              className="m-1"
              key={`${index}-name`}
              placeholder={'Name'}
              multiline={true}
              value={key}
              onChangeText={text => {
                delete headers[key];
                setHeaders({
                  ...headers,
                  [text]: headers[key],
                });
              }}
            />
            <TextInput
              className="m-1"
              key={`${index}-value`}
              placeholder={'Value'}
              multiline={true}
              value={headers[key]}
              onChangeText={text => {
                setHeaders({
                  ...headers,
                  [key]: text,
                });
              }}
            />
          </View>
        ))}

        <Button
          mode="contained"
          className={`m-1`}
          onPress={() => {
            // onSubmit(values);
            setHeaders({
              ...headers,
              Key: 'Value',
            });
          }}>
          +
        </Button>
      </View>
    </View>
  );
};

const Avatar = ({displayText, photoUrl}) => {
  const avatarText = displayText ? displayText.slice(0, 1) : 'A';
  return (
    <View className="items-center justify-center bg-green-300 w-24 h-24 rounded-full">
      {
        photoUrl ? (
          <Image source={{uri: photoUrl}} style={{width: 100, height: 100, borderRadius: 50}} />
        ) : <Text className="text-3xl font-bold">{avatarText.toUpperCase()}</Text>
      }
    </View>
  );
};

const HandleSelector = () => {
  const {
    checkHandleAvailability,
    user,
    setHandle: setUserHandle,
    isSettingHandle,
    setHandleError,
  } = useUser();
  const [handle, setHandle] = useState(user.handle || '');
  const [isAvailable, setIsAvailable] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleInputChange = text => {
    setHandle(text.toLowerCase());
    setIsAvailable(null);
    setErrorMessage('');
  };

  const handleSubmit = async () => {
    if (!handle.trim()) {
      alert('Handle cannot be empty.');
      return;
    }
    // console.log(user.handle, handle);
    if (user.handle && handle.toLowerCase() === user.handle.toLowerCase()) {
      alert('This is already your handle.');
      return;
    }
    // alert(handle.trim())
    setUserHandle(handle.trim());
  };

  return (
    <View className="flex-1 p-4 justify-center items-center bg-ideaSurface rounded-lg">
      {/* <Text className="text-lg font-bold mb-4">Choose a Handle:</Text> */}
      <TextInput
        value={handle}
        onChangeText={handleInputChange}
        placeholder="Enter your desired handle"
        className="w-full p-4 border border-gray-300 rounded-lg mb-4 bg-white"
      />
      {/* <View className="mt-2"> */}
      <Pressable
        onPress={handleSubmit}
        className="w-full rounded-lg items-center bg-buttonSuccessBg active:opacity-70">
        <View className="p-2">
          {isSettingHandle ? (
            <ActivityIndicator />
          ) : (
            <Text className="text-ideaTextLight text-md">Set Handle</Text>
          )}
        </View>
      </Pressable>
    </View>
  );
};

const ProfileCard = ({user}) => {
  const displayHandle = user.handle ? user.handle : 'Anonymous';
  const photoUrl = user.photoURL || null;
  
  return (
    <View className="bg-white rounded-lg shadow-lg p-4 m-4">
      {/* Header Section */}
      <View className="items-center">
        <Avatar displayText={displayHandle} photoUrl={photoUrl} />
      </View>

      {/* Body Section */}
      <View className="mt-4">
        <View className="flex-row justify-center">
          {/* <Text className="text-sm font-medium text-gray-600">Email:</Text> */}
          <Text className="text-sm text-gray-800">
            {user.displayName || 'Anonymous'}
          </Text>
        </View>
      </View>
    </View>
  );
};

const SettingsScreen = ({provider, providerName}) => {
  const navigation = useNavigation();
  const {user} = useUser();
  const {logout} = useFirebase();

  return (
    <SafeAreaView className="flex-1 bg-ideaBg">
      <View className="flex-row h-8 items-center m-2">
        <View className="flex-1 items-start justify-center">
          <Pressable
          className="p-1 active:opacity-70"
            onPress={() => {
              navigation.goBack();
            }}>
            <Chevron color="black" />
          </Pressable>
        </View>
        <View className="flex-1 items-center justify-center">
          <Text className="text-2xl text-ideaText">Settings</Text>
        </View>
        <View className="flex-1 items-end justify-center"></View>
      </View>

      {/* <Designer /> */}

      <ScrollView className="flex-1 p-4 bg-ideaBg">
        {!user.isAnonymous && <ProfileCard user={user} />}
        {!user.isAnonymous && <HandleSelector />}
        {user.isAnonymous && (
          <View className="flex-1 mt-2 p-4 justify-center items-center bg-ideaSurface rounded-lg">
            <Text className="text-ideaDarkSubText">Sign up and manage your profile. This gives you the ability to setup vendor API credentials and other advanced features.</Text>
            <Pressable
              onPress={() => {
                navigation.navigate('Auth');
              }}
              className="w-full rounded-lg items-center bg-buttonSuccessBg p-2 m-4 active:opacity-70">
              <Text className="text-ideaTextLight text-md">Sign Up</Text>
            </Pressable>
          </View>
        )}

        {!user.isAnonymous && (
          <View className="flex-1 mt-2 p-4 justify-center items-center bg-ideaSurface rounded-lg">
            <Text className="text-ideaDarkSubText">Setup your credentials for third party APIs here. 
              This helps your APIs call other APIs like PayPal, News API etc. from the server-side using secure credentials.</Text>
            <Pressable
              onPress={() => {
                navigation.navigate('VendorAPI');
              }}
              className="w-full rounded-lg items-center bg-buttonSuccessBg p-2 m-4 active:opacity-70">
              <Text className="text-ideaTextLight text-md">Manage API Credentials</Text>
            </Pressable>
          </View>
        )}

        {/* {!user.isAnonymous && (
          <View className="flex-1 mt-2 p-4 justify-center items-center bg-ideaSurface rounded-lg">
            <Pressable
              onPress={logout}
              className="w-full rounded-lg items-center bg-ideaDanger p-2 m-4">
              <Text className="text-ideaTextLight text-md">Sign Out</Text>
            </Pressable>
          </View>
        )}         */}
      </ScrollView>
    </SafeAreaView>
  );
};

export default SettingsScreen;
