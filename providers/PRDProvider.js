import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery,
} from '@tanstack/react-query';
import { db, serverTimestamp } from '@/firebaseConfig';
import { useAssistant } from '@/providers/AssistantProvider';
import { useUser } from '@/providers/UserProvider';

// Create a new QueryClient
const prdQueryClient = new QueryClient();

// Create context
const PRDContext = createContext();

// Custom hook to use the PRD context
export const usePRD = () => {
  const context = useContext(PRDContext);
  if (!context) {
    throw new Error('usePRD must be used within a PRDProvider');
  }
  return context;
};

export const PRDProvider = ({ children }) => {
  const { currentThread } = useAssistant();
  const { user } = useUser();

  const [prdContent, setPRDContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  console.log(currentThread)
  // Fetch PRD content when component mounts
  useEffect(() => {
    console.log('Fetching PRD content...', currentThread);
    const fetchPRD = async () => {
      setLoading(true);
      
      // Safety check - ensure we have user and thread before querying
      if (!user?.uid || !currentThread?.id) {
        setLoading(false);
        return;
      }
      console.log('Fetching PRD for user:', user.uid, 'and thread:', currentThread.id);
      try {
        const prdFileDocRef = doc(
          db,
          `/users/${user.uid}/threads/${currentThread.id}/files`,
          'shell----prd----index.md'
        );
        
        const prdFileDoc = await getDoc(prdFileDocRef);
        
        if (prdFileDoc.exists()) {
          const data = prdFileDoc.data();
          setPRDContent(data.code || '');
          
          // Update React Query cache with new data
          prdQueryClient.setQueryData(['prd'], data.code || '');
        } else {
          setPRDContent('');
          
          // Update React Query cache with empty PRD
          prdQueryClient.setQueryData(['prd'], '');
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching PRD: ', err);
        setError(err.message);
        setLoading(false);
      }
    };
    
    fetchPRD();
  }, [user, currentThread, prdQueryClient]);

  // Hook for querying PRD directly with React Query
  const usePRDQuery = () => {
    return useQuery({
      queryKey: ['prd'],
      queryFn: () => prdContent,
      enabled: !loading, // Only enable once initial loading is done
    });
  };

  // Create or update PRD mutation
  const useUpdatePRD = () => {
    return useMutation({
      mutationFn: async (newContent) => {
        if (!user?.uid || !currentThread?.id) {
          throw new Error('Missing user or thread ID for PRD update');
        }
        
        const prdFileDocRef = doc(
          db,
          `/users/${user.uid}/threads/${currentThread.id}/files`,
          'shell----prd----index.md'
        );
        
        // Check if PRD exists
        const prdFileDoc = await getDoc(prdFileDocRef);
        
        if (prdFileDoc.exists()) {
          // Update existing PRD
          await updateDoc(prdFileDocRef, {
            code: newContent,
            updatedAt: serverTimestamp(),
          });
        } else {
          // Create new PRD
          await setDoc(prdFileDocRef, {
            code: newContent,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        
        // Update state and cache
        setPRDContent(newContent);
        prdQueryClient.setQueryData(['prd'], newContent);
        
        return newContent;
      },
      onSuccess: () => {
        console.log('PRD updated successfully');
      },
      onError: (error) => {
        console.error('Error updating PRD:', error);
        setError(error.message);
      },
    });
  };

  const value = {
    prdContent,
    loading,
    error,
    usePRDQuery,
    useUpdatePRD,
  };

  return (
    <PRDContext.Provider value={value}>{children}</PRDContext.Provider>
  );
};

// Wrapper component that provides both QueryClient and PRDContext
export const PRDProviderWithQueryClient = ({ children }) => {
  return (
    <QueryClientProvider client={prdQueryClient}>
      <PRDProvider>{children}</PRDProvider>
    </QueryClientProvider>
  );
};

export default PRDProviderWithQueryClient;