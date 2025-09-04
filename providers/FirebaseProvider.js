import { createContext, useContext, useEffect, useState } from 'react';
import { db, loginInAnonymously, auth } from '@/firebaseConfig.js';
import AsyncStorage from '@react-native-async-storage/async-storage'; // Import AsyncStorage

const FirebaseContext = createContext();

export const FirebaseProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const subscriber = auth.onAuthStateChanged(onAuthStateChanged);
    return subscriber; // Unsubscribe on unmount
  }, []);

  const onAuthStateChanged = async (user) => {
    if (user) {
      // console.log('User details:', JSON.stringify(user, null, 2));
      setUser(user);

      // Fetch token if not already set
      if (!token) {
        const storedToken = await AsyncStorage.getItem('authToken');
        if (storedToken) {
          setToken(storedToken);
        } else {
          const newToken = await user.getIdToken();
          setToken(newToken);
          await AsyncStorage.setItem('authToken', newToken);
        }
      }
    } else {
      setUser(null);
      console.log('No user is signed in.');
      setToken(null);
      await AsyncStorage.removeItem('authToken'); // Clear token on sign-out
    }
  };

  const handleAnonymousSignUp = async () => {
    try {
      const { user } = await loginInAnonymously();
      const newToken = await user.getIdToken();
      setToken(newToken);

      // Persist token
      await AsyncStorage.setItem('authToken', newToken);
    } catch (error) {
      console.error(error);
    }
  };

  const getFirebaseErrorMessage = (error) => {
    if (!error.message) {
      return 'An error occurred';
    }
    if (error.message.includes('auth/invalid-email')) {
      return 'Invalid credentials';
    }
    if (error.message.includes('auth/operation-not-allowed')) {
      return 'Invalid credentials';
    }
    if (error.message.includes('auth/invalid-password')) {
      return 'Invalid credentials';
    }
    return error.message.replace('Firebase: ', '');
  };

  const logout = async () => {
    try {
      await auth.signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  }

  useEffect(() => {
    // Retrieve token from storage and try to auto-sign-in
    const initializeToken = async () => {
      const storedToken = await AsyncStorage.getItem('authToken');
      if (storedToken) {
        setToken(storedToken);
        console.log('Token restored from storage:');
      } else {
        console.log('No stored token found, signing up anonymously.');
        await handleAnonymousSignUp();
      }
    };

    initializeToken();
  }, []);

  return (
    <FirebaseContext.Provider value={{ db, auth, user, token, logout, getFirebaseErrorMessage }}>
      {children}
    </FirebaseContext.Provider>
  );
};

// Custom hook that lets you access Firebase services
export const useFirebase = () => {
  return useContext(FirebaseContext);
};
