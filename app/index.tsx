import { useFirebase } from '@/providers/FirebaseProvider';
import { Redirect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const { user } = useFirebase();

  if (user) {
    return <Redirect href="/threads" />;
  }

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
      {/* <View className="bg-red-300 w-12 h-12 flex-1"></View> */}
    </SafeAreaView>
  );
}
