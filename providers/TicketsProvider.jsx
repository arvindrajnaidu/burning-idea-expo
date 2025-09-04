import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  addDoc,
  setDoc,
  getDocs,
  getDoc,
} from 'firebase/firestore';
import {
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery,
} from '@tanstack/react-query';
import { db, serverTimestamp } from '@/firebaseConfig';
import { useAssistant } from './AssistantProvider';
import { useUser } from './UserProvider';
import { format } from 'date-fns';

// Create a new QueryClient
export const queryClient = new QueryClient();

// Create context
const TicketsContext = createContext();

// Custom hook to use the tickets context
export const useTickets = () => {
  const context = useContext(TicketsContext);
  if (!context) {
    throw new Error('useTickets must be used within a TicketsProvider');
  }
  return context;
};

const TEAM = {
  ceo: {
    name: 'Alex Chen',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    role: 'CEO',
    engineeringGroup: 'Leadership',
  },
  'ui-pm': {
    name: 'Giselle Crawley',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    role: 'UI PM',
    engineeringGroup: 'ui',
  },
  'api-pm': {
    name: 'Michelle Gardner',
    avatar: 'https://randomuser.me/api/portraits/women/30.jpg',
    role: 'API PM',
    engineeringGroup: 'backend',
  },
  'sales-pm': {
    name: 'Samuel Thompson',
    avatar: 'https://randomuser.me/api/portraits/men/50.jpg',
    role: 'Sales PM',
    engineeringGroup: 'sales',
  },
  'api-architect': {
    name: 'Sarah Johnson',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    role: 'API Architect',
    engineeringGroup: 'backend',
  },
  'api-designer': {
    name: 'Jordan Lee',
    avatar: 'https://randomuser.me/api/portraits/men/37.jpg',
    role: 'API Designer',
    engineeringGroup: 'backend',
  },
  'api-builder': {
    name: 'Priya Patel',
    avatar: 'https://randomuser.me/api/portraits/women/88.jpg',
    role: 'API Developer',
    engineeringGroup: 'backend',
  },
  'api-tester': {
    name: 'Miguel Sanchez',
    avatar: 'https://randomuser.me/api/portraits/men/67.jpg',
    role: 'API Tester',
    engineeringGroup: 'backend',
  },
  'ui-dataprovider': {
    name: 'Emma Wilson',
    avatar: 'https://randomuser.me/api/portraits/women/33.jpg',
    role: 'Frontend Data',
    engineeringGroup: 'frontend',
  },
  'ui-architect': {
    name: 'Lucas Brown',
    avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
    role: 'Frontend Architect',
    engineeringGroup: 'frontend',
  },
  'ui-builder': {
    name: 'Sophia Kim',
    avatar: 'https://randomuser.me/api/portraits/women/55.jpg',
    role: 'Frontend Developer',
    engineeringGroup: 'frontend',
  },
  'ui-lead': {
    name: 'Oliver Taylor',
    avatar: 'https://randomuser.me/api/portraits/men/68.jpg',
    role: 'Frontend Lead',
    engineeringGroup: 'frontend',
  },
  'ui-tester': {
    name: 'Ava Martinez',
    avatar: 'https://randomuser.me/api/portraits/women/77.jpg',
    role: 'DevOps Engineer',
    engineeringGroup: 'devops',
  },
  marketer: {
    name: 'Valerie Hudson',
    avatar: 'https://randomuser.me/api/portraits/women/67.jpg',
    role: 'Sales Marketer',
    engineeringGroup: 'sales',
  },
};

export const TicketsProvider = ({ children }) => {
  const { currentThread } = useAssistant();
  const { user } = useUser();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Set up real-time listener when component mounts
  useEffect(() => {
    setLoading(true);
    // console.log(currentThread)
    console.log('Component mounted, setting up ticket listener');
    // Safety check - ensure we have user and thread before querying
    if (!user?.uid || !currentThread?.id) {
      //   console.error('Missing user or thread ID for ticket query');
      setLoading(false);
      return () => {}; // Return empty cleanup function
    }
    console.log(
      'Setting up ticket listener for user:',
      user.uid,
      currentThread.id
    );
    try {
      const path = `users/${user.uid}/threads/${currentThread.id}/tickets`;
      // console.log('Querying tickets at path:', path);

      const ticketsRef = collection(db, path);
      const q = query(ticketsRef, orderBy('createdAt', 'asc'));

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          console.log(
            'Snapshot received, document count:',
            snapshot.docs.length
          );

          const ticketList = snapshot.docs.map((doc) => {
            const data = doc.data();
            // console.log('Processing ticket:', doc.id, data);

            // Safety check for createdAt to avoid runtime errors
            let createdAtDisplay = 'Unknown date';
            if (data.createdAt && data.createdAt.seconds) {
              try {
                createdAtDisplay = format(
                  new Date(data.createdAt.seconds * 1000),
                  'MMM d, h:mm a'
                );
              } catch (err) {
                console.error('Error formatting date for ticket:', doc.id, err);
              }
            }
            const completionPercentage =
              data.status === 'COMPLETED' || typeof status === 'undefined'
                ? 100
                : 0;
            return {
              id: doc.id,
              ...data,
              engineer: TEAM[data.engineerType] || TEAM['api-tester'], // Fallback if engineerType is invalid
              createdAtDisplay,
              tags: data.tags || [data.engineerType],
              completionPercentage,
            };
          });

          setTickets(ticketList);
          setLoading(false);

          // Update React Query cache with new data
          // console.log(ticketList)
          queryClient.setQueryData(['tickets'], ticketList);
        },
        (err) => {
          console.error('Error getting tickets: ', err);
          setError(err.message);
          setLoading(false);
        }
      );

      // Clean up listener on unmount
      return () => {
        console.log('Cleaning up ticket listener');
        unsubscribe();
      };
    } catch (err) {
      console.error('Error setting up tickets listener: ', err);
      setError(err.message);
      setLoading(false);
      return () => {}; // Return empty cleanup function
    }
  }, [user, currentThread && currentThread.id, queryClient]); // Add missing dependencies

  // Filter functions
  const getTicketsByStatus = (status) => {
    return tickets.filter((ticket) => ticket.status === status);
  };

  const getTicketsByEngineer = (engineerName) => {
    return tickets.filter((ticket) => ticket.engineer.name === engineerName);
  };

  const getTicketsByPriority = (priority) => {
    return tickets.filter((ticket) => ticket.priority === priority);
  };

  const getTicketsByTag = (tag) => {
    return tickets.filter((ticket) => ticket.tags.includes(tag));
  };

  // Hook for querying tickets directly with React Query
  const useTicketsQuery = () => {
    return useQuery({
      queryKey: ['tickets'],
      queryFn: () => tickets,
      enabled: !loading, // Only enable once initial loading is done
    });
  };

  // Hook for querying a single ticket
  const useTicket = (ticketId) => {
    return useQuery({
      queryKey: ['ticket', ticketId],
      queryFn: () => tickets.find((ticket) => ticket.id === ticketId),
      enabled: !loading && !!ticketId,
    });
  };

  // Hook for filtered tickets
  const useFilteredTickets = (filterFn) => {
    return useQuery({
      queryKey: ['filtered-tickets', filterFn.toString()],
      queryFn: () => tickets.filter(filterFn),
      enabled: !loading,
    });
  };

  // Create ticket mutation
  const useCreateTicket = () => {
    return useMutation({
      mutationFn: async (newTicket) => {
        console.log(currentThread.id, 'currentThread.id');
        console.log(`/users/${user.uid}/threads/${currentThread.id}`);
        // Lock the thread when creating a ticket
        const threadRef = doc(
          db,
          `/users/${user.uid}/threads/${currentThread.id}`
        );
        await updateDoc(threadRef, { status: 'LOCKED' });
        console.log('Thread locked for ticket creation');
        // Clear backlog
        if (newTicket.engineerType) {
          const backLogKey = `${newTicket.engineerType}-backLog`;
          updateDoc(threadRef, {
            [backLogKey]: [],
          });
          console.log(`Backlog: ${backLogKey} cleared for ticket creation`);
        }

        // Create tickets collection reference
        const ticketsRef = collection(
          db,
          `/users/${user.uid}/threads/${currentThread.id}/tickets`
        );
        // Update PRD
        const prdFileDocRef = doc(
          db,
          `/users/${user.uid}/threads/${currentThread.id}/files`,
          'shell----prd----index.md'
        );
        // if prd does not exist, create it
        const prdFileDoc = await getDoc(prdFileDocRef);
        if (!prdFileDoc.exists()) {
          await setDoc(prdFileDocRef, {
            code: newTicket.description,
          });
        }
        // console.log('PRD updated');
        // Prepare the ticket data with serverTimestamp
        const ticketData = {
          ...newTicket,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          engineerType: newTicket.engineerType || 'ceo',
          tags: newTicket.tags || [],
        };
        // console.log(ticketData, 'ticketData');
        const docRef = await addDoc(ticketsRef, ticketData);
        console.log('Ticket created:', docRef.id);
        return { id: docRef.id, ...ticketData };
      },
      onSuccess: () => {
        // No need to invalidate the query as the onSnapshot will update automatically
        console.log('Ticket created successfully');
      },
      onError: (error) => {
        console.error('Error creating ticket:', error);
      },
    });
  };

  // Update ticket mutation
  const useUpdateTicket = () => {
    return useMutation({
      mutationFn: async ({ ticketId, updatedData }) => {
        const ticketRef = doc(
          db,
          `/users/${user.uid}/threads/${currentThread.id}/tickets/${ticketId}`
        );

        // Include updatedAt timestamp
        const updateData = {
          ...updatedData,
          updatedAt: serverTimestamp(),
        };

        await updateDoc(ticketRef, updateData);
        return { id: ticketId, ...updateData };
      },
      onSuccess: () => {
        // No need to invalidate the query as the onSnapshot will update automatically
        console.log('Ticket updated successfully');
      },
      onError: (error) => {
        console.error('Error updating ticket:', error);
      },
    });
  };

  const value = {
    tickets,
    loading,
    error,
    getTicketsByStatus,
    getTicketsByEngineer,
    getTicketsByPriority,
    getTicketsByTag,
    useTicketsQuery,
    useTicket,
    useFilteredTickets,
    useCreateTicket,
    useUpdateTicket,
  };

  return (
    <TicketsContext.Provider value={value}>{children}</TicketsContext.Provider>
  );
};

// Wrapper component that provides both QueryClient and TicketsContext
export const TicketsProviderWithQueryClient = ({ children }) => {
  return (
    <QueryClientProvider client={queryClient}>
      <TicketsProvider>{children}</TicketsProvider>
    </QueryClientProvider>
  );
};

export default TicketsProviderWithQueryClient;
