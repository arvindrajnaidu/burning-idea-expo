import { initializeApp, getApps, getApp } from 'firebase/app';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import {
  getFirestore,
  connectFirestoreEmulator,
  serverTimestamp as st,
} from 'firebase/firestore';

import {
  initializeAuth,
  getReactNativePersistence,
  signInAnonymously,
  connectAuthEmulator,
} from 'firebase/auth';

// Initialize Firebase
const firebaseConfig = {
  apiKey: 'AIzaSyD6_lxdo3A3NTAJpO51TbLwGZfaEt2gfps',
  authDomain: 'npm-publish-2cf11.firebaseapp.com',
  projectId: 'npm-publish-2cf11',
  storageBucket: 'burningidea',
  messagingSenderId: '320488322378',
  appId: '1:320488322378:web:e2571746f4973c13febdb3',
  measurementId: 'G-8J75MYNTYZ',
};

var app;
if (!getApps().length) {
  console.log('Initializing Firebase app');
  app = initializeApp(firebaseConfig);
  console.log('Firebase app initialized');
} else {
  app = getApp();
}

export const serverTimestamp = st;

// Initialize auth with more robust error handling
let auth;
try {
  console.log('Firebase auth initializing', initializeAuth);
  // Check if auth is already initialized
  const persistence = getReactNativePersistence(ReactNativeAsyncStorage);
  console.log('Persistence:', persistence);
  auth = initializeAuth(app, {
    persistence,
  });
  console.log('Firebase auth initialized with persistence');
} catch (error) {
  console.error('Error during auth initialization:', error);
}

export { auth };

console.log('Firebase auth initialized');

export const loginInAnonymously = () => {
  return signInAnonymously(auth);
};

export const db = getFirestore(app);

if (process.env.NODE_ENV === 'development') {
  console.log('Using Firestore emulator');
  connectFirestoreEmulator(db, 'localhost', 8080);
  connectAuthEmulator(auth, 'http://localhost:9099');
}

export default app;
