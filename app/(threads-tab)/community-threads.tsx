import { Image, StyleSheet, Platform, View } from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import CommunityThreads from '@/components/CommunityThreads.jsx';
import CommunityProvider from '@/providers/CommunityProvider';

export default function ThreadsScreen() {
  return (
      <CommunityProvider>
        <CommunityThreads />
      </CommunityProvider>
  );
}
