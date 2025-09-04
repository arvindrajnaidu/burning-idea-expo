import React, { createContext, useContext, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import {useFirebase} from './FirebaseProvider';
// Create context
const CommunityContext = createContext();

// Custom hook to use the Community context
export const useCommunity = () => {
  const context = useContext(CommunityContext);
  if (!context) {
    throw new Error('useCommunity must be used within a CommunityProvider');
  }
  return context;
};

// CommunityProvider component
export const CommunityProvider = ({ children }) => {
  const [threadLimit, setThreadLimit] = useState(10);
  const {db} = useFirebase();

  // Fetch top threads using React Query
  const {
    data: topThreads,
    isLoading,
    isError,
    error,
    refetch
  } = useQuery({
    queryKey: ['topThreads', threadLimit],
    queryFn: async () => {
      try {
        const threadsQuery = query(
          collection(db, 'top-threads'),
        //   orderBy('createdAt', 'desc'),
        //   limit(threadLimit)
        );
        
        const querySnapshot = await getDocs(threadsQuery);
        const threads = [];
        
        querySnapshot.forEach((doc) => {
          threads.push({
            id: doc.id,
            ...doc.data()
          });
        });
        return threads;
      } catch (err) {
        console.error('Error fetching top threads:', err);
        throw new Error(err.message);
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: true,
  });

  // Function to load more threads
  const loadMoreThreads = () => {
    setThreadLimit(prevLimit => prevLimit + 10);
  };

  // Function to manually refresh the threads
  const refreshThreads = () => {
    refetch();
  };

  // Value to be provided by the context
  const value = {
    topThreads: topThreads || [],
    isLoading,
    isError,
    error,
    loadMoreThreads,
    refreshThreads,
    threadLimit
  };

  return (
    <CommunityContext.Provider value={value}>
      {children}
    </CommunityContext.Provider>
  );
};

export default CommunityProvider;