
import { SafeAreaView } from 'react-native-safe-area-context';
import AppTypeSelection from '@/components/AppTypeSelection.jsx';

export default function AppTypeSelectionScreen() {
  return (
    <SafeAreaView className="flex-1">
      <AppTypeSelection />
    </SafeAreaView>
  )
}