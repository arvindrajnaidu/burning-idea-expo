import AppUsersProvider from '@/providers/AppUsersProvider.js';
import AppUsersScreen from '@/components/screens/ProductScreen/AppUsersScreen.jsx';

export default function AppUsersScreenScreen() {
  return (
      <AppUsersProvider>
        <AppUsersScreen />
      </AppUsersProvider>
  );
}
