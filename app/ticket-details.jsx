import { TicketsProvider } from '@/providers/TicketsProvider';
import TicketDetails from '@/components/screens/TicketsScreen/TicketDetails';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TicketsDetails() {
  return (
    <TicketsProvider>
      <SafeAreaView className="flex-1">
        <TicketDetails />
      </SafeAreaView>
    </TicketsProvider>
  );
}
