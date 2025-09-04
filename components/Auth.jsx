import React, {useState} from 'react';
import {View, Text, Pressable, Image} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
// import {
//   AppleButton,
//   appleAuth,
// } from '@invertase/react-native-apple-authentication';
// import * as AppleAuthentication from 'expo-apple-authentication';

import {auth} from '@/firebaseConfig';

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithCredential,
  OAuthProvider,
} from 'firebase/auth';
import {useFirebase} from '@/providers/FirebaseProvider';
// import useGoogleAuth from '@/hooks/use-google-auth';
// import GoogleIcon from '../assets/Google.png';

const CloseButton = ({color}) => (
  <Ionicons name="close-outline" size={24} color={color} />
);

const GoogleButton = ({ onGoogleButtonPress }) => {
    return (
      <View className="w-full items-center p-4">
        <Pressable
          onPress={onGoogleButtonPress}
          className="flex-row p-3 mx-2 w-[204px] h=[45px] rounded-lg bg-white justify-center items-center border border-gray-300 shadow-md">
          <Image
            source={GoogleIcon}
            style={{ width: 18, height: 18, marginRight: 8 }}
          />
          <Text className="text-black font-medium">Sign in with Google</Text>
        </Pressable>
      </View>
    );
};

export default function AuthScreen() {
  const navigation = useNavigation();
  // const {signIn} = useGoogleAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true); // Toggle between login and signup modes
  const [error, setError] = useState('');
  const {getFirebaseErrorMessage} = useFirebase();

  const isValidEmail = email => {
    // Basic email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleAuth = async () => {
    setError('');
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    try {
      if (isLogin) {
        // Log in the user
        const userCredential = await signInWithEmailAndPassword(
          auth,
          email,
          password,
        );
        await AsyncStorage.setItem('userToken', userCredential.user.uid); // Store user token
        navigation.goBack(); // Navigate to Home screen
      } else {
        // Sign up the user
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          email,
          password,
        );
        await AsyncStorage.setItem('userToken', userCredential.user.uid); // Store user token
        navigation.goBack(); // Navigate to Home screen
      }
    } catch (e) {
      setError(getFirebaseErrorMessage(e));
    }
  };

  async function onAppleButtonPress() {
    // performs login request
    const appleAuthRequestResponse = await appleAuth.performRequest({
      requestedOperation: appleAuth.Operation.LOGIN,
      // Note: it appears putting FULL_NAME first is important, see issue #293
      requestedScopes: [appleAuth.Scope.EMAIL],
    });

    // get current authentication state for user
    // /!\ This method must be tested on a real device. On the iOS simulator it always throws an error.
    const credentialState = await appleAuth.getCredentialStateForUser(
      appleAuthRequestResponse.user,
    );

    // use credentialState response to ensure the user is authenticated
    if (credentialState === appleAuth.State.AUTHORIZED) {
      console.log('Apple Authenticated');
      // user is authenticated
      const {identityToken, nonce} = appleAuthRequestResponse;

      //   console.log(identityToken, nonce);
      // Create a Firebase credential

      const provider = new OAuthProvider('apple.com');
      const appleCredential = provider.credential({
        idToken: identityToken,
        rawNonce: nonce,
      });

      //   console.log(appleCredential);
      //   const {identityToken, nonce} = appleAuthRequestResponse;

      await signInWithCredential(auth, appleCredential);
      navigation.goBack();
    }
  }

  async function onGoogleButtonPress() {
    await signIn();
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-100">
      <View contentContainerStyle={{flexGrow: 1}} className="p-5">
        <View className="flex-row h-8 mx-2 items-center mx-2">
          <View className="flex-1 w-full items-center justify-center">
            <Text className="text-2xl text-ideaText"></Text>
          </View>
          <View className="flex-1 w-full items-center justify-center">
            <Text className="text-2xl text-ideaText">Sign In</Text>
          </View>
          <View className="flex-1 w-full items-end justify-center">
            <Pressable
              onPress={() => {
                navigation.goBack();
              }}>
              <CloseButton color="black" />
            </Pressable>
          </View>
        </View>

        {/* <Text className="text-lg text-center mb-5 mt-10">
          {isLogin ? 'Login to Your Account' : 'Create an Account'}
        </Text>
        <TextInput
          label="Email"
          mode="outlined"
          value={email}
          onChangeText={text => {
            setEmail(text);
            setError(''); // Clear error when user edits email
          }}
          className="w-full mb-4 bg-white"
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          label="Password"
          mode="outlined"
          value={password}
          onChangeText={setPassword}
          className="w-full mb-4 bg-white"
          secureTextEntry
        />
        {error ? (
          <Text className="text-red-500 text-sm text-center mb-4">{error}</Text>
        ) : null}
        <Button
          mode="contained"
          onPress={handleAuth}
          className="w-full mt-2 bg-blue-500"
          disabled={!email || !password}>
          {isLogin ? 'Login' : 'Sign Up'}
        </Button>
        <Pressable onPress={() => setIsLogin(!isLogin)} className="mt-4">
          <Text className="text-blue-600 text-center">
            {isLogin
              ? "Don't have an account? Sign Up"
              : 'Already have an account? Login'}
          </Text>
        </Pressable> */}
      </View>
      <View className="flex-1 items-center justify-end py-2">
        {/* <AppleButton
          buttonStyle={AppleButton.Style.BLACK}
          buttonType={AppleButton.Type.SIGN_IN}
          style={{
            width: 200, // You must specify a width
            height: 45, // You must specify a height
          }}
          onPress={() => onAppleButtonPress()}
        />
        <GoogleButton onGoogleButtonPress={onGoogleButtonPress} /> */}
      </View>
    </SafeAreaView>
  );
}
