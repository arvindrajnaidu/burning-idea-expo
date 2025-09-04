import React, {createContext, useContext, useEffect, useState} from 'react';
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  getDoc,
  addDoc,
} from 'firebase/firestore';
import {db} from '@/firebaseConfig';
import {useFirebase} from './FirebaseProvider';
import {
  getFunctions,
  httpsCallable,
  connectFunctionsEmulator,
} from 'firebase/functions';
import {useMutation, useQuery} from '@tanstack/react-query';

// Create a context
const UserContext = createContext();

// UserProvider Component
export const UserProvider = ({children}) => {
  const {user: fbUser} = useFirebase();
  const [user, setUser] = useState(fbUser || {});

  const setHandle = async handle => {
    try {
      const functions = getFunctions(); // Initialize Firebase Functions
      // Ensure we connect to the local emulator
      if (__DEV__) {
        console.log('Using Functions emulator');
        connectFunctionsEmulator(functions, 'localhost', 5001); // Replace with your emulator's host and port
      }
      const setUserHandle = httpsCallable(functions, 'setUserHandle'); // Reference the callable function
      await setUserHandle({handle}); // Call the function with the handle
      // Refresh the user object
      setUser(prevUser => ({
        ...prevUser,
        handle,
      }));
      
      return {handle};
    } catch (error) {
      throw new Error(
        error.message || 'Unable to set the handle. Please try again.',
      );
    }
  };

  const setAPICreds = async ({apiProvider, credentials}) => {
    try {
      const functions = getFunctions();
      if (__DEV__) {
        console.log('Using Functions emulator');
        connectFunctionsEmulator(functions, 'localhost', 5001);
      }
      const setAPICredentials = httpsCallable(functions, 'setAPICredentials');
      await setAPICredentials({apiProvider, creds: credentials});
      // Update user
      setUser(prevUser => ({
        ...prevUser,
        apiCreds: {
          ...prevUser.apiCreds,
          [apiProvider]: {creds: credentials},
        },
      }));
      return {apiProvider, creds: credentials};
    } catch (error) {
      throw new Error(
        error.message || 'Unable to set the credentials. Please try again.',
      );
    }
  };

  const setHandleMutation = useMutation({
    mutationFn: setHandle, // Function to mutate
    onSuccess: ({handle}) => {
      console.log('Handle set successfully:', handle);
      setUser(prevUser => ({
        ...prevUser,
        handle,
      }));
      alert('Handle set successfully');
    },
    onError: error => {
      //   console.error('Error setting handle:', error.message || error);
      alert(error.message || 'Unable to set the handle. Please try again.');
    },
  });

  const setAPICredsMutation = useMutation({
    mutationFn: setAPICreds, // Function to mutate
    onSuccess: ({apiProvider, creds}) => {
      //   console.log('API Creds set successfully:', apiProvider, creds);
      setUser(prevUser => ({
        ...prevUser,
        apiCreds: {
          ...prevUser.apiCreds,
          [apiProvider]: {creds},
        },
      }));
      alert('API Creds set successfully');
    },
    onError: error => {
      alert(error.message || 'Unable to set the API Creds. Please try again.');
    },
  });

  const getAPICredentials = async () => {
    if (fbUser.isAnonymous) {
      return null
    }
    try {
      console.log(fbUser.uid, '<<< Fetching API Creds');
      // const userDocRef = doc(db, 'users', fbUser.uid);
      const credsRef = collection(db, 'users', fbUser.uid, 'credentials');
      const querySnapshot = await getDocs(credsRef);
      const apiCreds = {};
      querySnapshot.forEach(doc => {
        apiCreds[doc.id] = {creds: doc.data().creds};
      });
      console.log(apiCreds, '<<< Read API Creds');
      console.log(user, '<<< user');
      setUser(prevUser => ({
        ...prevUser,
        apiCreds: {
          ...prevUser.apiCreds,
          ...apiCreds,
        },
      }));
      return apiCreds;
    } catch (error) {
      console.error('Error fetching apiCreds data:', error);
      return null;
    }
  };

  const getAPICredsQuery = useQuery({
    queryKey: ['apiCreds'],
    queryFn: getAPICredentials,
    enabled: !!fbUser,
  });

  const getUser = async () => {
    console.log('Fetching user data', fbUser);
    try {
      const userDocRef = doc(db, 'users', fbUser.uid);
      const userDoc = await getDoc(userDocRef);

      if (userDoc.exists()) {
        const userData = userDoc.data();
        setUser(prevUser => ({
          ...prevUser,
          ...userData,
        }));
        return {...user, ...userData};
      } else {
        return null;
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      return null;
    }
  };

  const getUserQuery = useQuery({
    queryKey: ['user'],
    queryFn: getUser,
    enabled: !!fbUser,
  });

  useEffect(() => {
    if (fbUser) {
      setUser(prevUser => ({
        ...prevUser,
        ...fbUser,
      }));
    }
  }, [fbUser]);

  return (
    <UserContext.Provider
      value={{
        user,
        setHandle: setHandleMutation.mutate,
        isSettingHandle: setHandleMutation.isPending,
        setHandleError: setHandleMutation.error,
        setAPICreds: setAPICredsMutation.mutate,
        isSettingAPICreds: setAPICredsMutation.isPending,
        setAPICredsError: setAPICredsMutation.error,
        getAPICreds: getAPICredsQuery,
        getUser: getUserQuery,
      }}>
      {children}
    </UserContext.Provider>
  );
};

// Custom hook to use UserContext
export const useUser = () => {
  return useContext(UserContext);
};
