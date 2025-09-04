import Tickets from '@/components/screens/TicketsScreen/TicketsScreen.jsx';
import { TicketsProvider } from '@/providers/TicketsProvider';

export default function TicketsScreen() {
  return (
      <TicketsProvider>
        <Tickets />
      </TicketsProvider>
  );
}
