import EnvVariablesScreen from '@/components/screens/ProductScreen/EnvVariablesScreen.jsx';
import SecretsProviderWithQueryClient from '@/providers/SecretsProvider';

export default function AppSecretsScreen() {
  return (
      <SecretsProviderWithQueryClient>
        <EnvVariablesScreen />
    </SecretsProviderWithQueryClient>
  );
}
