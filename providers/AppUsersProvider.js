import React, { createContext, useContext } from 'react';
import {
  collection,
  query,
  onSnapshot,
  doc,
  getDocs,
  updateDoc,
  addDoc,
} from 'firebase/firestore';
import {
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { db, serverTimestamp } from '@/firebaseConfig';
import { useAssistant } from './AssistantProvider';
import { useUser } from './UserProvider';

// Create a new QueryClient
export const queryClient = new QueryClient();

// Create context
const AppUsersContext = createContext();

// Custom hook to use the users context
export const useAppUsers = () => {
  const context = useContext(AppUsersContext);
  if (!context) {
    throw new Error('useAppUsers must be used within a UsersProvider');
  }
  return context;
};

export const AppUsers = ({ children }) => {
  const { user } = useUser();
  const { currentThread } = useAssistant();
  const queryClient = useQueryClient();

  // Define the query key
  const appUsersQueryKey = ['app-users', user?.uid, currentThread?.id];

  // Main query for fetching app users
  const appUsersQuery = useQuery({
    queryKey: appUsersQueryKey,
    queryFn: async () => {
      if (!user?.uid || !currentThread?.id) return [];
  
      const appUsersRef = collection(
        db,
        `/users/${user.uid}/threads/${currentThread.id}/app-users`
      );
      console.log(`/users/${user.uid}/threads/${currentThread.id}/app-users`, '<<< fetching app users');
  
      try {
        const q = query(appUsersRef);
        const snapshot = await getDocs(q);
        const usersList = snapshot.docs.map(doc => {
          const data = doc.data();
          console.log(data, '<<< app user data');
          return {
            id: doc.id,
            displayName: data.firstName + ' ' + data.lastName || 'Unknown',
            ...data,
            role: data.role || 'guest',
          };
        });
        console.log(usersList, '<<< app users list');
        return usersList;
      } catch (error) {
        console.error('Error getting users:', error);
        throw error;
      }
    },
    enabled: Boolean(user?.uid && currentThread?.id),
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });

  // Cleanup the snapshot listener when query is unmounted
  React.useEffect(() => {
    return () => {
      const unsubscribe = queryClient.getQueryData(['unsubscribe', ...appUsersQueryKey]);
      if (typeof unsubscribe === 'function') {
        console.log('Cleaning up users listener');
        unsubscribe();
      }
    };
  }, [queryClient, appUsersQueryKey]);

  // Create user mutation
  const createUserMutation = useMutation({
    mutationFn: async (newUser) => {
      if (!user?.uid || !currentThread?.id) {
        throw new Error('User or thread not available');
      }
      
      // Prepare the user data with serverTimestamp
      const userData = {
        ...newUser,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        roleType: newUser.roleType || 'user', // Default role if not specified
        status: newUser.status || 'active',
        tags: newUser.tags || [newUser.roleType || 'user'],
      };

      // Create new user document
      const appUsersRef = collection(
        db,
        `users/${user.uid}/threads/${currentThread.id}/app-users`
      );
      const docRef = await addDoc(appUsersRef, userData);
      console.log('User created:', docRef.id);

      return { id: docRef.id, ...userData };
    }
    // No need for onSuccess or onError as the onSnapshot will update automatically
  });

  // Update user mutation
  const updateUserMutation = useMutation({
    mutationFn: async ({ userId, updatedData }) => {
      if (!user?.uid || !currentThread?.id) {
        throw new Error('User or thread not available');
      }
      
      const appUserRef = doc(
        db, 
        `users/${user.uid}/threads/${currentThread.id}/app-users/${userId}`
      );

      // Include updatedAt timestamp
      const updateData = {
        ...updatedData,
        updatedAt: serverTimestamp(),
      };

      await updateDoc(appUserRef, updateData);
      return { id: userId, ...updateData };
    }
    // No need for onSuccess or onError as the onSnapshot will update automatically
  });

  // Custom mutation for updating user's last login
  const updateLastLoginMutation = useMutation({
    mutationFn: async (userId) => {
      if (!user?.uid || !currentThread?.id) {
        throw new Error('User or thread not available');
      }
      const appUserRef = doc(
        db, 
        `users/${user.uid}/threads/${currentThread.id}/app-users/${userId}`
      );  
      const updateData = {
        lastLoginAt: serverTimestamp(),
      };
      await updateDoc(appUserRef, updateData);
      return { id: userId, ...updateData };
    }
  });

  const value = {
    users: appUsersQuery.data || [],
    loading: appUsersQuery.isLoading,
    error: appUsersQuery.error,
    useAppUsersQuery: () => appUsersQuery,
    useCreateUser: () => createUserMutation,
    useUpdateUser: () => updateUserMutation,
    useUpdateLastLogin: () => updateLastLoginMutation,
  };

  return (
    <AppUsersContext.Provider value={value}>
      {children}
    </AppUsersContext.Provider>
  );
};

// Wrapper component that provides both QueryClient and AppUsersContext
export const AppUsersWithQueryClient = ({ children }) => {
  return (
    <QueryClientProvider client={queryClient}>
      <AppUsers>{children}</AppUsers>
    </QueryClientProvider>
  );
};

export default AppUsersWithQueryClient;