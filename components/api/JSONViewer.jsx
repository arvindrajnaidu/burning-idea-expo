import React, {useState} from 'react';
import {View, TouchableOpacity} from 'react-native';
import {Text} from 'react-native-paper';
// import { ChevronRight, ChevronDown } from 'lucide-react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ScrollView } from 'react-native-gesture-handler';

const JsonViewer = ({data, groupKey = null, indentLevel = 0, expandAll = false}) => {
//   const theme = useTheme();
  const [expanded, setExpanded] = useState(expandAll);

  // Styling based on indent level
  const indent = indentLevel + 16;

  // Function to get the type color
  const getTypeColor = value => {

    if (value === null) return 'text-red-500';
    switch (typeof value) {
      case 'number':
        return 'text-blue-300';
      case 'boolean':
        return 'text-red-300';
      case 'string':
        return 'text-green-300';
      default:
        return 'text-white';
    }
  };

  // Function to format the value
  const formatValue = value => {
    if (value === null) return 'null';
    if (value === undefined) return 'undefined';
    if (typeof value === 'string') return `"${value}"`;
    return String(value);
  };

  // Function to get the preview of complex data
  const getPreview = data => {
    if (Array.isArray(data)) {
        // return `Array(${data.length})`;
      return `Array]`;
    }
    if (typeof data === 'object' && data !== null) {
      const keys = Object.keys(data);
        // return `Object{${keys.length}}`;
      return `Object}`;
    }
    return formatValue(data);
  };

  // Render different types of values
  const renderValue = (value, key = null) => {
    // Handle null and undefined
    if (value === null || value === undefined) {
      return (
        <Text className={`p-1 ${getTypeColor(value)}`}>
          {key && <Text className="text-ideaText">{key}: </Text>}
          {formatValue(value)}
        </Text>
      );
    }

    // Handle primitive values
    if (typeof value !== 'object') {
      return (
        <Text className="p-1">
          {key && <Text className="text-ideaText">{key}: </Text>}
          <Text className={`${getTypeColor(value)}`}>{formatValue(value)}</Text>
        </Text>
      );
    }

    // Handle arrays and objects
    return (
      <ScrollView className="p-1 bg-ideaBgLight">
        <TouchableOpacity
          onPress={() => setExpanded(!expanded)}
          className="flex-row items-center"
          >
          {expanded ? (
            <Ionicons name="chevron-down" size={20} color="white" />
          ) : (
            <Ionicons name="chevron-forward" size={20} color="white" />
          )}
          <Text>
            {key && (
              <Text className="text-ideaText">{key}: </Text>
            )}
            <Text className="text-ideaText">
              {Array.isArray(value) ? '[' : '{'}
              {!expanded && <Text className="text-white">{getPreview(value)}</Text>}
            </Text>
          </Text>
        </TouchableOpacity>

        {expanded && (
          <View style={{marginLeft: 8}}>
            {Array.isArray(value)
              ? // Render array items
                value.map((item, index) => (
                  <View key={index} style={{marginLeft: indent}}>
                    <JsonViewer
                      data={item}
                      indentLevel={indentLevel + 1}
                      expandAll={expandAll}
                    />
                  </View>
                ))
              : // Render object properties
                Object.entries(value).map(([propKey, propValue], index) => (
                  <View key={propKey} style={{marginLeft: indent}}>
                    <JsonViewer
                      data={propValue}
                      indentLevel={indentLevel + 1}
                      expandAll={expandAll}
                      groupKey={propKey}
                    />
                  </View>
                ))}
          </View>
        )}
        {expanded && (
          <Text className="text-white" style={{marginLeft: indent}}>
            {Array.isArray(value) ? ']' : '}'}
          </Text>
        )}
      </ScrollView>
    );
  };

  return renderValue(data, groupKey);
};

export default JsonViewer;
