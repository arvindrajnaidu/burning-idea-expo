import React, {createContext, useContext, useState, useEffect} from 'react';
import {
  doc,
  updateDoc,
  getDoc,
  collection,
  getDocs,
  setDoc,
} from 'firebase/firestore';
import {
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery,
} from '@tanstack/react-query';
import {db, serverTimestamp} from '@/firebaseConfig';
import {useAssistant} from './AssistantProvider';
import {useUser} from './UserProvider';

// Create a new QueryClient for secrets
export const secretsQueryClient = new QueryClient();

// Create context
const SecretsContext = createContext();

// Custom hook to use the secrets context
export const useSecrets = () => {
  const context = useContext(SecretsContext);
  if (!context) {
    throw new Error('useSecrets must be used within a SecretsProvider');
  }
  return context;
};

export const SecretsProvider = ({children}) => {
  const {currentThread} = useAssistant();
  const {user} = useUser();

  const [prodSecrets, setProdSecrets] = useState({});
  const [stageSecrets, setStageSecrets] = useState({});
  const [secretNames, setSecretNames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch secrets when component mounts or thread changes
  useEffect(() => {
    const fetchSecrets = async () => {
      setLoading(true);

      // Safety check - ensure we have user and thread before querying
      if (!user?.uid || !currentThread?.id) {
        setLoading(false);
        return;
      }

      try {
        // Get the thread document
        const threadRef = doc(db, `users/${user.uid}/threads/${currentThread.id}`);
        const threadDoc = await getDoc(threadRef);
        
        if (!threadDoc.exists()) {
          setError('Thread document not found');
          setLoading(false);
          return;
        }
        
        const threadData = threadDoc.data();
        
        // Get the secret names from the thread document
        const names = threadData['secret-names'] || [];
        setSecretNames(names);
        
        // Get the production secrets
        const prodSecretsRef = collection(threadRef, 'prod-secrets');
        const prodSnapshot = await getDocs(prodSecretsRef);
        
        // Convert to a map of name -> value
        const prodSecretsMap = {};
        prodSnapshot.docs.forEach(doc => {
          prodSecretsMap[doc.id] = doc.data().value || '';
        });
        
        // Get the staging secrets
        const stageSecretsRef = collection(threadRef, 'stage-secrets');
        const stageSnapshot = await getDocs(stageSecretsRef);
        
        // Convert to a map of name -> value
        const stageSecretsMap = {};
        stageSnapshot.docs.forEach(doc => {
          stageSecretsMap[doc.id] = doc.data().value || '';
        });
        
        setProdSecrets(prodSecretsMap);
        setStageSecrets(stageSecretsMap);
        
        // Update React Query cache
        secretsQueryClient.setQueryData(['prod-secrets'], prodSecretsMap);
        secretsQueryClient.setQueryData(['stage-secrets'], stageSecretsMap);
        secretsQueryClient.setQueryData(['secret-names'], names);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching secrets:', err);
        setError(err.message);
        setLoading(false);
      }
    };
    
    fetchSecrets();
  }, [user, currentThread]);

  // Hook for querying production secrets
  const useProdSecretsQuery = () => {
    return useQuery({
      queryKey: ['prod-secrets'],
      queryFn: () => prodSecrets,
      enabled: !loading,
    });
  };

  // Hook for querying staging secrets
  const useStageSecretsQuery = () => {
    return useQuery({
      queryKey: ['stage-secrets'],
      queryFn: () => stageSecrets,
      enabled: !loading,
    });
  };

  // Hook for querying secret names
  const useSecretNamesQuery = () => {
    return useQuery({
      queryKey: ['secret-names'],
      queryFn: () => secretNames,
      enabled: !loading,
    });
  };

  // Add new secret
  const useAddSecret = () => {
    return useMutation({
      mutationFn: async (secretName) => {
        const threadRef = doc(db, `users/${user.uid}/threads/${currentThread.id}`);
        const threadDoc = await getDoc(threadRef);
        
        if (!threadDoc.exists()) {
          throw new Error('Thread document not found');
        }
        
        const threadData = threadDoc.data();
        
        // Get current secret names
        const names = threadData['secret-names'] || [];
        
        // Check if name already exists
        if (names.includes(secretName)) {
          throw new Error(`Secret with name "${secretName}" already exists`);
        }
        
        // Add the new name to the array
        const updatedNames = [...names, secretName];
        
        // Update the thread document with the new array
        await updateDoc(threadRef, {
          'secret-names': updatedNames,
          updatedAt: serverTimestamp(),
        });
        
        // Create empty documents in both collections
        const prodSecretRef = doc(threadRef, 'prod-secrets', secretName);
        await setDoc(prodSecretRef, {
          value: '',
          updatedAt: serverTimestamp(),
        });
        
        const stageSecretRef = doc(threadRef, 'stage-secrets', secretName);
        await setDoc(stageSecretRef, {
          value: '',
          updatedAt: serverTimestamp(),
        });
        
        return secretName;
      },
      onSuccess: (secretName) => {
        console.log('Secret added successfully');
        
        // Update the local state
        setSecretNames(prev => [...prev, secretName]);
        setProdSecrets(prev => ({...prev, [secretName]: ''}));
        setStageSecrets(prev => ({...prev, [secretName]: ''}));
        
        // Update React Query cache
        secretsQueryClient.setQueryData(['secret-names'], prev => [...prev, secretName]);
        secretsQueryClient.setQueryData(['prod-secrets'], prev => ({...prev, [secretName]: ''}));
        secretsQueryClient.setQueryData(['stage-secrets'], prev => ({...prev, [secretName]: ''}));
      },
      onError: error => {
        console.error('Error adding secret:', error);
      },
    });
  };

  // Update production secret value
  const useUpdateProdSecret = () => {
    return useMutation({
      mutationFn: async ({name, value}) => {
        const threadRef = doc(db, `users/${user.uid}/threads/${currentThread.id}`);
        
        // Get the production secret document
        const secretRef = doc(threadRef, 'prod-secrets', name);
        
        // Update the secret value
        await setDoc(secretRef, {
          value,
          updatedAt: serverTimestamp(),
        });
        
        return {name, value};
      },
      onSuccess: ({name, value}) => {
        console.log('Production secret updated successfully');
        
        // Update the local state
        setProdSecrets(prev => ({...prev, [name]: value}));
        
        // Update React Query cache
        secretsQueryClient.setQueryData(['prod-secrets'], prev => ({...prev, [name]: value}));
      },
      onError: error => {
        console.error('Error updating production secret:', error);
      },
    });
  };

  // Update staging secret value
  const useUpdateStageSecret = () => {
    return useMutation({
      mutationFn: async ({name, value}) => {
        const threadRef = doc(db, `users/${user.uid}/threads/${currentThread.id}`);
        
        // Get the staging secret document
        const secretRef = doc(threadRef, 'stage-secrets', name);
        
        // Update the secret value
        await setDoc(secretRef, {
          value,
          updatedAt: serverTimestamp(),
        });
        
        return {name, value};
      },
      onSuccess: ({name, value}) => {
        console.log('Staging secret updated successfully');
        
        // Update the local state
        setStageSecrets(prev => ({...prev, [name]: value}));
        
        // Update React Query cache
        secretsQueryClient.setQueryData(['stage-secrets'], prev => ({...prev, [name]: value}));
      },
      onError: error => {
        console.error('Error updating staging secret:', error);
      },
    });
  };

  // Remove a secret
  const useRemoveSecret = () => {
    return useMutation({
      mutationFn: async (secretName) => {
        const threadRef = doc(db, `users/${user.uid}/threads/${currentThread.id}`);
        const threadDoc = await getDoc(threadRef);
        
        if (!threadDoc.exists()) {
          throw new Error('Thread document not found');
        }
        
        const threadData = threadDoc.data();
        
        // Get current secret names
        const names = threadData['secret-names'] || [];
        
        // Remove the name from the array
        const updatedNames = names.filter(name => name !== secretName);
        
        // Update the thread document with the new array
        await updateDoc(threadRef, {
          'secret-names': updatedNames,
          updatedAt: serverTimestamp(),
        });
        
        // Delete the secret from both collections
        await setDoc(doc(threadRef, 'prod-secrets', secretName), { deleted: true });
        await setDoc(doc(threadRef, 'stage-secrets', secretName), { deleted: true });
        
        return secretName;
      },
      onSuccess: (secretName) => {
        console.log('Secret removed successfully');
        
        // Update the local state
        setSecretNames(prev => prev.filter(name => name !== secretName));
        
        setProdSecrets(prev => {
          const newSecrets = {...prev};
          delete newSecrets[secretName];
          return newSecrets;
        });
        
        setStageSecrets(prev => {
          const newSecrets = {...prev};
          delete newSecrets[secretName];
          return newSecrets;
        });
        
        // Update React Query cache
        secretsQueryClient.setQueryData(['secret-names'], prev => 
          prev.filter(name => name !== secretName)
        );
        
        secretsQueryClient.setQueryData(['prod-secrets'], prev => {
          const newSecrets = {...prev};
          delete newSecrets[secretName];
          return newSecrets;
        });
        
        secretsQueryClient.setQueryData(['stage-secrets'], prev => {
          const newSecrets = {...prev};
          delete newSecrets[secretName];
          return newSecrets;
        });
      },
      onError: error => {
        console.error('Error removing secret:', error);
      },
    });
  };

  // Return context provider with values
  return (
    <SecretsContext.Provider
      value={{
        secretNames,
        prodSecrets,
        stageSecrets,
        loading,
        error,
        useProdSecretsQuery,
        useStageSecretsQuery,
        useSecretNamesQuery,
        useAddSecret,
        useUpdateProdSecret,
        useUpdateStageSecret,
        useRemoveSecret,
      }}>
      {children}
    </SecretsContext.Provider>
  );
};

// Wrapper component that provides the QueryClient
export const SecretsProviderWithQueryClient = ({children}) => {
  return (
    <QueryClientProvider client={secretsQueryClient}>
      <SecretsProvider>{children}</SecretsProvider>
    </QueryClientProvider>
  );
};

export default SecretsProviderWithQueryClient;