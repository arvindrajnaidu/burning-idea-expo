import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Custom hook for managing state that is also persisted to AsyncStorage
function usePersistedState(key, initialValue, shouldSaveNull = true) {
  const [value, setValue] = useState(initialValue);

  // Load the initial value from AsyncStorage
  useEffect(() => {
    (async () => {
      try {
        const savedValue = await AsyncStorage.getItem(key);
        if (savedValue !== null) {
          setValue(JSON.parse(savedValue));
        }
      } catch (error) {
        console.error('Failed to load the value from AsyncStorage', error);
      }
    })();
  }, [key]);

  // Save the value to AsyncStorage whenever it changes
  useEffect(() => {
    (async () => {
      if (value === null && !shouldSaveNull) {
        return;
      }
      try {
        const savingValue = typeof value === 'string' ? value : JSON.stringify(value);
        console.log(key, savingValue, '<<< saving to AsyncStorage')
        await AsyncStorage.setItem(key, savingValue);
        console.log(key, savingValue, 'Saved the value to AsyncStorage');
      } catch (error) {
        console.error('Failed to save the value to AsyncStorage', error);
      }
    })();
  }, [value, key]);

  return [value, setValue];
}

export default usePersistedState;
