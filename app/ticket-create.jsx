import { TicketsProvider } from '@/providers/TicketsProvider';
import TicketCreationScreen from '@/components/screens/TicketsScreen/TicketCreationScreen';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TicketsCreate() {
  return (
    <TicketsProvider>
      <SafeAreaView className="flex-1">
        <TicketCreationScreen />
      </SafeAreaView>
    </TicketsProvider>
  );
}
