import React, {createContext, useContext, useEffect, useState} from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  limit,
  updateDoc,
  where,
} from 'firebase/firestore';

export const AssistantContext = createContext();

import {
  uniqueNamesGenerator,
  adjectives,
  animals,
} from 'unique-names-generator';
import {useFirebase} from '@/providers/FirebaseProvider';

import {
  connectFunctionsEmulator,
  getFunctions,
  httpsCallable,
} from 'firebase/functions';
import {useQuery} from '@tanstack/react-query';
import {serverTimestamp} from '@/firebaseConfig.js';

const config = {
  dictionaries: [adjectives, animals],
  separator: ' ',
  length: 2,
};

function capitalizeName(name) {
  return name
    .split(' ') // Split the name by spaces
    .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()) // Capitalize first letter and make the rest lowercase
    .join(' '); // Join the parts back together
}

export const AssistantProvider = ({children, isApp}) => {
  // UI
  const [threads, setThreads] = useState(null);
  const [currentThread, setCurrentThread] = useState(null);
  const [apps, setApps] = useState([]);
  const {db, user} = useFirebase();
  // const [appError, setAppError] = useState(null);
  const [currentApp, setCurrentApp] = useState(null);
  const [selectedThreads, setSelectedThreads] = useState([]);

  const currentThreadId = currentThread ? currentThread.id : null;

  // Listen to threads
  useEffect(() => {
    user && refreshThreads();
  }, [user]);

  // Dev
  useEffect(() => {
    if (!currentThread || !user || !user.uid) {
      return;
    }

    console.log('Setting up listener for thread ');

    const threadDocRef = doc(
      db,
      `users/${user.uid}/threads/${currentThread.id}`,
    );

    const unsubscribe = onSnapshot(threadDocRef, async doc => {
      if (doc.exists()) {
        const thread = doc.data();
        // console.log('Thread code changed to', thread.code);
        // setAppError(null);

        setCurrentThread({
          id: doc.id,
          ...thread,
        });
      } else {
        console.log("Document doesn't exist");
        // Handle the case where the document does not exist, if necessary
      }
    });

    // writeLocalFile(currentThread.id, currentThread.compiledCode).then(filePath => {
    //   setCurrentThread({
    //     ...currentThread,
    //     localFilePath: filePath,
    //   });
    // });

    // Cleanup subscription on component unmount or when `currentThreadId` changes
    return () => unsubscribe();
  }, [currentThreadId, user, db]);

  // DEV
  async function acceptStory(content, isTweak = false) {
    console.log('Accepting story on Thread ID ', currentThread.id);
    setCurrentThread({...currentThread, status: 'SUBMITTED'});
    const threadRef = doc(db, `users/${user.uid}/threads/${currentThread.id}`);
    const messagesRef = collection(
      db,
      `users/${user.uid}/threads/${currentThread.id}/messages`,
    );

    await updateDoc(threadRef, {
      status: 'SUBMITTED',
    });

    console.log('Adding message to thread');
    await addDoc(messagesRef, {
      role: 'user',
      content: content,
      isTweak,
      createdAt: serverTimestamp(),
      // aiProvider: 'llama',
      // aiProvider: 'google',
      // aiProvider: 'anthropic',
    });

    console.log('Message added to thread');
  }

  // Image is base64 and elements is a stringified JSON
  async function acceptWireframe(image, elements) {
    console.log('Accepting wireframe on Thread ID ', currentThread.id);

    setCurrentThread({...currentThread, status: 'SUBMITTED'});

    const threadRef = doc(db, `users/${user.uid}/threads/${currentThread.id}`);
    await updateDoc(threadRef, {
      status: 'SUBMITTED',
    });

    const messagesRef = collection(
      db,
      `users/${user.uid}/threads/${currentThread.id}/messages`,
    );

    console.log('Adding message to thread');
    await addDoc(messagesRef, {
      role: 'user',
      content: [
        {
          type: 'text',
          text: `This image is a layout of a React component. 
I want you to accurately build this out in react with special focus on how the components are arranged relative to each other.
Make sure the end result looks exactly like the image.
Be aware of how the components are nested and styled.
Note the colors and the sizes of the components.
Make sure the nested components are spaced correctly.
`,
        },
        {
          type: 'image_url',
          image_url: {
            url: image,
          },
        },
      ],
      isTweak: false,
      // aiProvider: 'anthropic',
      // aiProvider: 'google',
      createdAt: serverTimestamp(),
    });

    if (elements) {
      const threadDocRef = doc(
        db,
        `users/${user.uid}/threads/${currentThread.id}`,
      );
      await updateDoc(threadDocRef, {
        elements,
      });
      console.log('Doc updated with elements');
    }

    console.log('Message added to thread');

    // console.log('Creating run');
    // setStatus('Coding ...');
    // const createdRun = await openai.beta.threads.runs.create(currentThread.id, {
    //   assistant_id: ASSISTANT_ID,
    //   // tools,
    // });

    // console.log(createdRun, '<<< createdRun');
    // setRun(createdRun);
  }

  async function runTests() {
    try {
      console.log('Running tests on thread', currentThread.id);
      const functions = getFunctions(); // Initialize Firebase Functions
      // Ensure we connect to the local emulator
      if (__DEV__) {
        console.log('Using Functions emulator');
        connectFunctionsEmulator(functions, 'localhost', 5001); // Replace with your emulator's host and port
      }
      const runTests = httpsCallable(functions, 'runTests2'); // Reference the callable function
      const {data} = await runTests({threadId: currentThread.id}); // Call the function with the handle
      console.log('Results', data.results);
      return data.results;
    } catch (error) {
      throw new Error(
        error.message || 'Unable to set the handle. Please try again.',
      );
    }
  }

  async function cloneThread() {
    try {
      const functions = getFunctions(); // Initialize Firebase Functions
      // Ensure we connect to the local emulator
      if (__DEV__) {
        console.log('Using Functions emulator');
        connectFunctionsEmulator(functions, 'localhost', 5001); // Replace with your emulator's host and port
      }
      const cloneThreadFn = httpsCallable(functions, 'cloneThread', ); // Reference the callable function
      const data = await cloneThreadFn({
        threadId: currentThread.id,
      })
      console.log(data)
    } catch (error) {
      throw new Error(
        error.message || 'Unable to set the handle. Please try again.',
      );
    }
  }

  async function cloneCommunityThread(threadId) {
    try {
      const functions = getFunctions(); // Initialize Firebase Functions
      // Ensure we connect to the local emulator
      if (__DEV__) {
        console.log('Using Functions emulator');
        connectFunctionsEmulator(functions, 'localhost', 5001); // Replace with your emulator's host and port
      }
      const cloneThreadFn = httpsCallable(functions, 'cloneCommunityThread', ); // Reference the callable function
      console.log('Cloning thread', threadId);
      const data = await cloneThreadFn({
        threadId,
      })
      console.log(data)
    } catch (error) {
      throw new Error(
        error.message || 'Unable to clone thread. Please try again.',
      );
    }
  }

  const runTestsAndGetResults = useQuery({
    queryKey: ['runTests', {id: currentThread ? currentThread.id : null}],
    queryFn: () => {
      console.log('Running tests on thread', currentThread);
      return runTests(currentThread.id)
    },
    enabled: false,
    cacheTime: 0,
    staleTime: 0,
    retry: 0,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  const getSalesAndMarketing = useQuery({
    queryKey: ["getSales", { id: currentThread ? currentThread.id : null, uid: user?.uid }],
    queryFn: () => getSales(),
    enabled: !!currentThread?.id && !!user?.uid, // Only run when we have both thread and user
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    retry: 1,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  // UI
  async function startNewThread(type = 'general', name) {
    console.log('Is this the app?', isApp, user);

    if (!user) return;
    if (isApp) return;

    console.log('Starting new thread', type);
    const randomName = name || capitalizeName(uniqueNamesGenerator(config));

    const createdAt = serverTimestamp();
    console.log({
      name: randomName,
      type,
      status: 'CREATED',
      createdAt: createdAt,
      byMerging: selectedThreads,
    })
    const threadRef = await addDoc(
      collection(db, `users/${user.uid}/threads`),
      {
        name: randomName,
        type,
        status: 'CREATED',
        createdAt: createdAt,
        byMerging: selectedThreads,
      },
    );

    const createdThreadDoc = await getDoc(threadRef);
    const createdThread = {id: createdThreadDoc.id, ...createdThreadDoc.data()};

    // const createdThread = {
    //   id: threadRef.id,
    //   createdAt: createdAt,
    //   name: randomName,
    //   status: 'CREATED',
    //   type,
    // };
    console.log(createdThread, '<<< createdThread');

    setCurrentThread(createdThread);
    setThreads([createdThread, ...threads]);
    return createdThread;
  }

  async function refreshThreads() {
    try {
      console.log('Refreshing threads');
      const threadsCollectionRef = collection(db, `users/${user.uid}/threads`);
      const querySnapshot = await getDocs(
        query(threadsCollectionRef, orderBy('createdAt', 'desc')),
      );

      const tempThreads = [];
      querySnapshot.forEach(doc => {
        const thread = doc.data();
        // console.log('Thread', thread);
        tempThreads.push({
          id: doc.id,
          createdAt: thread.createdAt,
          name: thread.name,
          code: thread.code,
          status: thread.status,
          type: thread.type,
          shortId: thread.shortId,
          proxyAPI: thread.proxyAPI,
          compiledCode: thread.compiledCode,
        });
      });
      setThreads(tempThreads);
    } catch (error) {
      console.error('Error getting threads:', error);
    }
  }

  async function deleteThread(threadId) {
    try {
      const threadsCollectionRef = collection(db, `users/${user.uid}/threads`);
      // const querySnapshot = await getDocs(threadsCollectionRef);
      await deleteDoc(doc(threadsCollectionRef, threadId));
      const querySnapshot = await getDocs(
        query(threadsCollectionRef, orderBy('createdAt', 'desc')),
      );
      const tempThreads = [];
      querySnapshot.forEach(doc => {
        if (doc.id === threadId) return;
        const thread = doc.data();
        tempThreads.push({
          id: doc.id,
          ...thread,
        });
      });
      setThreads(tempThreads);
      await deleteMessages(threadId);
    } catch (error) {
      console.error('Error deleting threads:', error);
    }
  }

  async function deleteMessages(threadId) {
    const messagesCollectionRef = collection(
      db,
      `users/${user.uid}/threads/${threadId}/messages`,
    );
    const querySnapshot = await getDocs(messagesCollectionRef);
    // Delete each document in the subcollection
    for (const subDoc of querySnapshot.docs) {
      await deleteDoc(subDoc.ref); // Delete the subcollection document
    }
  }

  // async function cloneThread() {
  //   try {
  //     const randomName = `${currentThread.name} copy`; // uniqueNamesGenerator(config);
  //     console.log('New name', randomName, user.uid, currentThread.id);

  //     const threadRef = doc(
  //       db,
  //       `users/${user.uid}/threads/${currentThread.id}`,
  //     );
  //     const threadDoc = await getDoc(threadRef); // Get the existing thread document

  //     if (threadDoc.exists()) {
  //       const threadData = threadDoc.data(); // Get the thread data
  //       const threadsCollectionRef = collection(
  //         db,
  //         `users/${user.uid}/threads`,
  //       );

  //       // Create a new thread with the same data but a new name
  //       const rightNow = serverTimestamp();
  //       const newThreadRef = await addDoc(threadsCollectionRef, {
  //         ...threadData,
  //         name: randomName,
  //         createdAt: rightNow,
  //       });

  //       const newThread = {
  //         id: newThreadRef.id,
  //         ...threadData,
  //         name: randomName,
  //         createdAt: rightNow,
  //       };

  //       // Clone the messages
  //       console.log(
  //         `users/${user.uid}/threads/${threadRef.id}/messages`,
  //         'Copying messages',
  //       );
  //       const messagesCollectionRef = collection(
  //         db,
  //         `users/${user.uid}/threads/${threadRef.id}/messages`,
  //       );
  //       const messagesQuerySnapshot = await getDocs(messagesCollectionRef);
  //       const messages = [];
  //       messagesQuerySnapshot.forEach(doc => {
  //         // console.log(doc.data(), '<<< doc.data()');
  //         messages.push(doc.data());
  //       });
  //       const newMessagesCollectionRef = collection(
  //         db,
  //         `users/${user.uid}/threads/${newThreadRef.id}/messages`,
  //       );
  //       for (const message of messages) {
  //         await addDoc(newMessagesCollectionRef, {
  //           ...message,
  //           createdAt: serverTimestamp(),
  //           triggerDisabled: true,
  //         });
  //       }

  //       // Update state with the new thread
  //       setThreads(prevThreads => [...prevThreads, newThread]);
  //       setCurrentThread(newThread);
  //     } else {
  //       console.error('Thread does not exist.');
  //     }
  //   } catch (error) {
  //     console.error('Error cloning thread:', error);
  //   }
  // }

  async function updateThreadName(name) {
    try {
      const threadRef = doc(
        db,
        `users/${user.uid}/threads/${currentThread.id}`,
      );
      // const querySnapshot = await getDocs(threadsCollectionRef);
      await updateDoc(threadRef, {
        name: name,
      });

      let newThreads = threads.map(thread => {
        if (thread.id === currentThread.id) {
          return {...thread, name};
        }
        return thread;
      });
      setThreads(newThreads);
    } catch (error) {
      console.error('Error updating threads:', error);
    }
  }

  async function pauseThread() {
    try {
      const threadRef = doc(
        db,
        `users/${user.uid}/threads/${currentThread.id}`,
      );
      await updateDoc(threadRef, {
        status: 'PAUSED',
      });

      let newThreads = threads.map(thread => {
        if (thread.id === currentThread.id) {
          return {...thread, status: 'PAUSED'};
        }
        return thread;
      });
      setThreads(newThreads);
      setCurrentThread({
        ...currentThread,
        status: 'PAUSED',
      })
    } catch (error) {
      console.error('Error updating threads:', error);
    }
  }

  async function getThreadMessages() {
    const messagesRef = collection(
      db,
      `users/${user.uid}/threads/${currentThread.id}/messages`,
    );
    const docs = await getDocs(messagesRef);
    const messages = [];
    docs.forEach(doc => {
      messages.push(doc.data());
    });
    return messages;
  }

  async function getSales() {
    const salesData = {};
    
    // Define the document paths
    const docPaths = [
      { key: 'elevatorPitch', path: 'elevator-pitch' },
      { key: 'marketingEmail', path: 'marketing-email' },
      { key: 'pitchDeck', path: 'pitch-deck' }
    ];
    
    // Fetch each document
    for (const docPath of docPaths) {
      const docRef = doc(
        db,
        `users/${user.uid}/threads/${currentThread.id}/sales/${docPath.path}`
      );
      
      try {
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          salesData[docPath.key] = docSnap.data();
        } else {
          salesData[docPath.key] = null;
        }
      } catch (error) {
        console.error(`Error fetching ${docPath.path}:`, error);
        salesData[docPath.key] = null;
      }
    }
    
    return salesData;
  }

  async function getThreadDetails() {
    const threadRef = collection(
      db,
      `users/${user.uid}/threads/${threadRef.id}`,
    );
    const threadDoc = await getDoc(threadRef);

    const messages = [];
    docs.forEach(doc => {
      messages.push(doc.data());
    });
    return messages;
  }

  async function revertLastChange() {
    try {
      const messagesRef = collection(
        db,
        `users/${user.uid}/threads/${currentThread.id}/messages`,
      );
      const messagesQuery = query(
        messagesRef,
        // where('role', '==', 'assistant'),
        orderBy('createdAt', 'desc'),
        limit(3),
      );
      const snapshot = await getDocs(messagesQuery);
      const messages = snapshot.docs;

      console.log(messages.length, '<<<< messages length');
      if (messages.length === 0) {
        return;
      }

      if (messages.length > 0) {
        const lastAssistantMessage = messages[0];
        const lastUserMessage = messages[1];

        // Delete the last 2 messages
        console.log('Deleging Assistant MEssage');
        await deleteDoc(lastAssistantMessage.ref);
        console.log('Deleting last user MEssage');
        await deleteDoc(lastUserMessage.ref);

        console.log('Deleted last docs');
      }

      const newMessagesQuery = query(
        messagesRef,
        orderBy('createdAt', 'desc'),
        limit(1),
      );

      const newSnapshot = await getDocs(newMessagesQuery);
      const newMessages = newSnapshot.docs;

      if (newMessages.length > 0) {
        const newMessage = newMessages[0];
        const newMessageData = newMessage.data();
        const {content, runId, createdAt} = newMessageData;
        const {code, sectionNames} = JSON.parse(content);

        console.log('New message data', newMessageData);
        const threadRef = doc(
          db,
          `users/${user.uid}/threads/${currentThread.id}`,
        );
        await updateDoc(threadRef, {
          code,
          sectionNames,
          lastRunId: runId || null,
        });
      }
    } catch (error) {
      console.error('Error deleting the last message:', error);
    }
  }

  return (
    <AssistantContext.Provider
      value={{
        startNewThread,
        deleteThread,
        cloneThread,
        cloneCommunityThread,
        getThreadMessages,
        revertLastChange,
        acceptStory,
        acceptWireframe,
        setCurrentThread,
        updateThreadName,
        pauseThread,
        refreshThreads,
        // setAppError,
        setSelectedThreads,
        runTestsAndGetResults,
        getSalesAndMarketing,
        selectedThreads,
        currentThread,
        threads,
        apps,
        currentApp,
        // appError,
      }}>
      {children}
    </AssistantContext.Provider>
  );
};

export const useAssistant = () => useContext(AssistantContext);

export default AssistantProvider;
