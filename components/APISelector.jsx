import {useState} from 'react';
import {View, Text} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import {useAssistant} from '../providers/AssistantProvider.js';
import {ScrollView} from 'react-native-gesture-handler';
import {TouchableOpacity} from 'react-native';

const APISelector = ({items}) => {
  const {setSelectedThreads, selectedThreads, threads} = useAssistant();
  const [selectedItems, setSelectedItems] = useState([]);

  // Toggle selection for a given item
  const toggleSelection = item => {
    setSelectedItems(prevSelected =>
      prevSelected.includes(item)
        ? prevSelected.filter(i => i !== item)
        : [...prevSelected, item],
    );
  };

  return (
    <View className="bg-ideaBgLight p-2 mt-10 rounded-lg">
      <Text className="text-lg font-bold mb-2 text-ideaText">Select APIs</Text>
      <ScrollView>
        {threads
          .filter(t => t.type === 'api')
          .map(item => (
            <TouchableOpacity
              key={item.id}
              className="flex-row items-center mb-2"
              onPress={() => toggleSelection(item)}>
              <Ionicons
                name={
                  selectedItems.includes(item)
                    ? 'checkbox-outline'
                    : 'square-outline'
                }
                size={24}
                color={selectedItems.includes(item) ? 'green' : 'gray'}
                onPress={() => toggleSelection(item)}
              />

              <Text className="text-ideaText p-2">{item.name}</Text>
            </TouchableOpacity>
          ))}
      </ScrollView>
    </View>
  );
};

export default APISelector;
