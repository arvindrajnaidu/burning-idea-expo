import PRDEditor from '@/components/screens/TicketsScreen/PRDEditor.jsx';
import PRDProvider from '@/providers/PRDProvider';

export default function PRDViewScreen() {
  return (
      <PRDProvider>
        <PRDEditor />
      </PRDProvider>
  );
}
