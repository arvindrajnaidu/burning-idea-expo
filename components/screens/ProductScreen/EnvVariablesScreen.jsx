import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  FlatList,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useSecrets } from '../../../providers/SecretsProvider';
import BIButton from '@/components/ui/BIButton';

const EnvVariablesScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { environment = 'production', threadId } = route.params || {};
  
  const { 
    secretNames,
    prodSecrets,
    stageSecrets,
    loading, 
    error,
    useUpdateProdSecret,
    useUpdateStageSecret,
    useRemoveSecret
  } = useSecrets();
  
  // New state to track local edits before submitting to server
  const [localSecrets, setLocalSecrets] = useState({});
  
  // Get the appropriate secrets map based on environment
  const currentEnvironmentSecrets = environment === 'production' ? prodSecrets : stageSecrets;
  const otherEnvironmentSecrets = environment === 'production' ? stageSecrets : prodSecrets;
  
  // Initialize local state from server data
  useEffect(() => {
    if (secretNames.length > 0) {
      const initialLocalState = {};
      secretNames.forEach(name => {
        initialLocalState[name] = {
          value: currentEnvironmentSecrets[name] || ''
        };
      });
      setLocalSecrets(initialLocalState);
    }
  }, [secretNames, currentEnvironmentSecrets]);
  
  // Get mutations
  const updateProdSecret = useUpdateProdSecret();
  const updateStageSecret = useUpdateStageSecret();
  const removeSecret = useRemoveSecret();

  // Update local state without updating server
  const updateLocalEnvVarValue = (name, newValue) => {
    setLocalSecrets(prev => ({
      ...prev,
      [name]: {
        ...prev[name],
        value: newValue
      }
    }));
  };

  // Get current value from local state if available, otherwise from server data
  const getCurrentValue = (name) => {
    if (localSecrets[name]?.value !== undefined) {
      return localSecrets[name].value;
    }
    return currentEnvironmentSecrets[name] || '';
  };

  // Save environment variable to server when editing ends
  const saveEnvVariable = (name) => {
    const localValue = localSecrets[name]?.value;
    
    // Only proceed if there's a local value and it differs from the server value
    const serverValue = currentEnvironmentSecrets[name];
    
    // Skip update if no changes or if local value isn't set yet
    if (localValue === undefined || localValue === serverValue) {
      return;
    }
    
    const updateData = { 
      name,
      value: localValue
    };
    
    const updateMutation = environment === 'production' ? updateProdSecret : updateStageSecret;
    
    updateMutation.mutate(updateData, {
      onSuccess: () => {
        Alert.alert(
          "Saved",
          `Variable ${name} updated successfully!`,
          [{ text: "OK" }]
        );
      },
      onError: (error) => {
        Alert.alert(
          "Error",
          `Failed to update variable: ${error.message}`,
          [{ text: "OK" }]
        );
      }
    });
  };

  // Add functionality removed as requested

  // Build a list of secrets with combined data for displaying
  const secretsList = secretNames.map(name => ({
    name,
    value: currentEnvironmentSecrets[name] || '',
    otherValue: otherEnvironmentSecrets[name] || '',
    description: `Environment variable for ${name}`
  }));

  return (
    <View className="flex-1 bg-white dark:bg-gray-900">
      {/* Screen header */}
      <View className="flex-row items-center justify-between px-4 pt-6 pb-4 border-b border-gray-100 dark:border-gray-800">
        <View className="flex-row items-center">
          <Ionicons
            name="key-outline"
            size={24}
            color={environment === 'production' ? '#3b82f6' : '#8b5cf6'}
            className="mr-3"
          />
          <Text className="text-xl mx-2 font-semibold text-gray-900 dark:text-white">
          {environment === 'production' ? 'Production' : 'Staging'} Secrets
          </Text>
        </View>
        <BIButton variant="transparent" onPress={() => navigation.goBack()} round>
          <Ionicons name="close" size={24} color="#6b7280" />
        </BIButton>
      </View>

      {/* Environment Variables List */}
      <View className="flex-1">
        {loading ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#3b82f6" />
            <Text className="mt-2 text-gray-600 dark:text-gray-400">
              Loading secrets...
            </Text>
          </View>
        ) : error ? (
          <View className="flex-1 justify-center items-center px-4">
            <Ionicons name="alert-circle-outline" size={36} color="#ef4444" />
            <Text className="mt-2 text-red-500 text-center">
              Error: {error}
            </Text>
          </View>
        ) : secretNames.length === 0 ? (
          <View className="flex-1 justify-center items-center px-4">
            <Ionicons name="key-outline" size={36} color="#9ca3af" />
            <Text className="mt-2 text-gray-500 dark:text-gray-400 text-center">
              No secrets found.
            </Text>
          </View>
        ) : (
          <FlatList
            data={secretsList}
            keyExtractor={item => item.name}
            contentContainerClassName="px-4 py-2"
            ListHeaderComponent={
              <View className="flex-row justify-between items-center my-4 mx-4">
                <Text className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {secretNames.length} variable(s)
                </Text>
              </View>
            }
            renderItem={({item}) => {
              const currentValue = getCurrentValue(item.name);
              const hasOtherValue = !!item.otherValue;
              
              return (
                <View className="p-3 mb-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 shadow-sm">
                  <View className="flex-row justify-between items-center mb-2">
                    <View className="flex-row items-center">
                      <Text className="text-base font-medium text-gray-900 dark:text-white">
                        {item.name}
                      </Text>
                    </View>
                    <View className="flex-row">
                      <TouchableOpacity onPress={() => {
                        Alert.alert(
                          "Delete Secret",
                          `Are you sure you want to delete ${item.name}?`,
                          [
                            { text: "Cancel", style: "cancel" },
                            { 
                              text: "Delete", 
                              style: "destructive",
                              onPress: () => {
                                removeSecret.mutate(item.name, {
                                  onSuccess: () => {
                                    Alert.alert("Deleted", "Secret removed successfully");
                                  },
                                  onError: (err) => {
                                    Alert.alert("Error", `Failed to delete: ${err.message}`);
                                  }
                                });
                              }
                            }
                          ]
                        );
                      }}>
                        <Ionicons name="trash-outline" size={20} color="#ef4444" className="mr-2" />
                      </TouchableOpacity>
                      <TouchableOpacity>
                        <Ionicons name="information-circle-outline" size={20} color="#6b7280" />
                      </TouchableOpacity>
                    </View>
                  </View>
                  
                  <Text className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                    {item.description}
                  </Text>
                  
                  {/* Current Environment Value */}
                  <View className="mb-2">
                    <View className="bg-gray-50 dark:bg-gray-700 rounded-lg overflow-hidden">
                      <View className="flex-row">
                        <TextInput
                          className="flex-1 px-3 py-2 text-gray-900 dark:text-white"
                          value={currentValue}
                          onChangeText={(text) => updateLocalEnvVarValue(item.name, text)}
                          placeholder={`Enter ${environment} value...`}
                          placeholderTextColor="#9ca3af"
                          secureTextEntry={item.name.includes('KEY') || item.name.includes('SECRET') || item.name.includes('PASSWORD')}
                          onEndEditing={() => saveEnvVariable(item.name)}
                        />
                        <TouchableOpacity 
                          className="px-3 justify-center items-center bg-gray-100 dark:bg-gray-600"
                          onPress={() => saveEnvVariable(item.name)}
                        >
                          <Ionicons name="save-outline" size={20} color="#3b82f6" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                  
                  {/* Status indicator for other environment */}
                  <View className="flex-row items-center">
                    <View className={`w-2 h-2 rounded-full ${hasOtherValue ? 'bg-green-500' : 'bg-gray-300'} mr-2`} />
                    <Text className="text-xs text-gray-500">
                      {hasOtherValue 
                        ? `Has ${environment === 'production' ? 'staging' : 'production'} value` 
                        : `No ${environment === 'production' ? 'staging' : 'production'} value`}
                    </Text>
                  </View>
                </View>
              );
            }}
          />
        )}
      </View>
    </View>
  );
};

export default EnvVariablesScreen;