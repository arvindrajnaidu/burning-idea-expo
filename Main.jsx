import React, {useRef} from 'react';
import UI from '@/components/UI.jsx';
import AssistantProvider from '@/providers/AssistantProvider';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
// import {NavigationContainer} from '@react-navigation/native';
import {FirebaseProvider} from '@/providers/FirebaseProvider.js';
import {ConfigProvider} from '@/providers/ConfigProvider.js';
import {UserProvider} from '@/providers/UserProvider.js';
import { LogBox } from 'react-native';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes in milliseconds
      cacheTime: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
    },
    infiniteQueries: {
      staleTime: 1000 * 60, // 1 minute
      retry: 3,
    },
  },
});

LogBox.ignoreLogs(['Sending `onAnimatedValueUpdate` with no listeners registered.']);

const Main = props => {
  const {isMain, isApp, isDev, slug, miniAppFileUrl, threadId} = props;
  return (
    <FirebaseProvider>
      <QueryClientProvider client={queryClient}>
        <UserProvider>
          <ConfigProvider initialConfig={props}>
            {/* <BuildProvider isDev={isDev}> */}
              {/* <NavigationContainer> */}
                <AssistantProvider
                  {...{
                    slug,
                    threadId,
                    isApp,
                    isMain,
                    isDev,
                    miniAppFileUrl,
                  }}>
                  <UI />
                </AssistantProvider>
              {/* </NavigationContainer> */}
            {/* </BuildProvider> */}
          </ConfigProvider>
        </UserProvider>
      </QueryClientProvider>
    </FirebaseProvider>
  );
};

export default Main;
