import { SafeAreaView } from 'react-native-safe-area-context';
import Brainstorm from '@/components/Brainstorm.jsx';
import TicketsProvider from '@/providers/TicketsProvider.jsx';

export default function BrainstormScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
      <TicketsProvider>
        <Brainstorm />
      </TicketsProvider>
    </SafeAreaView>
  );
}
