import React, { useState, useEffect } from 'react';
import { View, ScrollView, useWindowDimensions } from 'react-native';
import {
  ActivityIndicator,
  Appbar,
  Button,
  Card,
  Chip,
  Divider,
  MD3Colors,
  Portal,
  Snackbar,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import { TabView, TabBar } from 'react-native-pager-view';
import yaml from 'js-yaml';
import JsonViewer from './JSONViewer';
import YAMLViewer from './YamlViewer';

// First, let's make sure we have the right dependencies:
// yarn add react-native-paper js-yaml react-native-pager-view

const EndpointList = ({ endpoints, selectedEndpoint, onEndpointSelect, theme, getMethodColor }) => {
    useEffect(() => {
        // default selected endpoint is the first one
        if (!selectedEndpoint && endpoints.length > 0) {
            onEndpointSelect(endpoints[0]);
        }
    })
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="h-12 flex-row">
      {endpoints.map((endpoint, index) => (
        <Card
          key={`${endpoint.path}-${endpoint.method}-${index}`}
          style={{ 
            margin: 8,
            backgroundColor: selectedEndpoint?.path === endpoint.path &&
              selectedEndpoint?.method === endpoint.method
              ? theme.colors.primaryContainer
              : theme.colors.surface
          }}
          onPress={() => onEndpointSelect(endpoint)}
        >
            {/* <View className="p-2 flex-row rounded">
            <Text className="text-md">{endpoint.method.toUpperCase()}</Text>
            <Text className="text-md">{endpoint.details.summary}</Text>
            </View> */}
          <Card.Title
            title={`${endpoint.method.toUpperCase()} - ${endpoint.path}`}
            subtitle={endpoint.details.summary}
            // left={() => (
            //   <Chip
            //     mode="flat"
            //     textStyle={{ color: 'black' }}
            //     style={{
            //       backgroundColor: getMethodColor(endpoint.method),
            //     }}
            //   >
            //     {endpoint.method.toUpperCase()}
            //   </Chip>
            // )}
          />
        </Card>
      ))}
    </ScrollView>
  );
};

const ApiViewer = ({ yamlUrl }) => {
  const theme = useTheme();
  const layout = useWindowDimensions();
  
  const [specification, setSpecification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedEndpoint, setSelectedEndpoint] = useState(null);
  const [requestBody, setRequestBody] = useState('');
  const [response, setResponse] = useState(null);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [tabs, setTabs] = useState([]);
  const [groupedEndpoints, setGroupedEndpoints] = useState({});

  const [yamlText, setYamlText] = useState('');

  useEffect(() => {
    fetchAndParseYaml();
  }, [yamlUrl]);

  const fetchAndParseYaml = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(yamlUrl);
      const yamlText = await response.text();
      const parsedSpec = yaml.load(yamlText);
      
      setSpecification(parsedSpec);
      
      // Process routes and endpoints
      const grouped = processSpecification(parsedSpec);
      setGroupedEndpoints(grouped);
      
      const newTabs = Object.keys(grouped).map(tag => ({
        key: tag,
        title: tag,
      }));
      setTabs(newTabs);

      setYamlText(yamlText);
      
    } catch (err) {
      setError('Failed to load API specification');
      showSnackbar('Error loading API specification');
    } finally {
      setLoading(false);
    }
  };

  const processSpecification = (spec) => {
    return Object.entries(spec.paths).reduce((acc, [path, methods]) => {
      Object.entries(methods).forEach(([method, details]) => {
        const tag = details.tags?.[0] || 'Default';
        if (!acc[tag]) acc[tag] = [];
        acc[tag].push({ path, method, details });
      });
      return acc;
    }, {});
  };

  const showSnackbar = (message) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };

  const handleEndpointSelect = (endpoint) => {
    setSelectedEndpoint(endpoint);
    setRequestBody(JSON.stringify(
      endpoint.details.requestBody?.content?.['application/json']?.schema?.example || {},
      null,
      2
    ));
    setResponse(null);
  };

  const handleSendRequest = async () => {
    if (!selectedEndpoint) return;

    try {
      const response = await fetch(selectedEndpoint.path, {
        method: selectedEndpoint.method.toUpperCase(),
        headers: {
          'Content-Type': 'application/json',
        },
        body: selectedEndpoint.method !== 'get' ? requestBody : undefined,
      });
      
      const data = await response.json();
      setResponse({
        status: response.status,
        data,
      });
    } catch (err) {
      showSnackbar('Request failed: ' + err.message);
    }
  };

  const getMethodColor = (method) => {
    const colors = {
      get: MD3Colors.green800,
      post: MD3Colors.blue800,
      put: MD3Colors.yellow800,
      delete: MD3Colors.error,
      patch: MD3Colors.purple800
    };
    return colors[method.toLowerCase()] || MD3Colors.neutral800;
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
        <Text variant="headlineMedium">Error</Text>
        <Text variant="bodyLarge">{error}</Text>
        <Button mode="contained" onPress={fetchAndParseYaml} style={{ marginTop: 20 }}>
          Retry
        </Button>
      </View>
    );
  }

//   console.log(tabs, '<<< tabs');
  console.log(selectedEndpoint && selectedEndpoint.details, '<<< groupedEndpoints'); 
  return (
    <View className="flex-1">
      {/* <Appbar.Header>
        <Appbar.Content title={specification?.info?.title || 'API Documentation'} />
      </Appbar.Header> */}

      <View className="flex-1">
        {/* Tabs */}
        {/* <View className="flex-row">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {tabs.map((tab, index) => (
              <Button
                key={tab.key}
                mode={activeTab === index ? 'contained' : 'text'}
                onPress={() => setActiveTab(index)}
                style={{ margin: 4 }}
              >
                {tab.title}
              </Button>
            ))}
          </ScrollView>
        </View> */}

        {/* Content */}
        <View className="flex-row">
          {tabs[activeTab] && (
            <EndpointList
              endpoints={groupedEndpoints[tabs[activeTab].key] || []}
              selectedEndpoint={selectedEndpoint}
              onEndpointSelect={handleEndpointSelect}
              theme={theme}
              getMethodColor={getMethodColor}
            />
          )}
        </View>

        {/* Selected Endpoint Details */}
        {selectedEndpoint && (
          <View className="flex-1 m-2">
            {/* <Card.Title
              title={selectedEndpoint.details.summary || selectedEndpoint.path}
              subtitle={selectedEndpoint.details.description}
            /> */}
            <View className="flex-1 rounded">
              {/* <Text variant="label">{}</Text> */}
              
              <JsonViewer data={selectedEndpoint.details} expandAll={true} />
              {/* <YAMLViewer yaml={yamlText} /> */}
              
              {/* <TextInput
                label="Request Body"
                multiline
                numberOfLines={6}
                value={requestBody}
                onChangeText={setRequestBody}
                style={{ marginVertical: 16 }}
              />
              
              <Button
                mode="contained"
                onPress={handleSendRequest}
                icon="send"
                style={{ marginBottom: 16 }}
              >
                Send Request
              </Button>

              {response && (
                <View>
                  <Text variant="labelLarge">
                    Status: {response.status}
                  </Text>
                  <Divider style={{ marginVertical: 8 }} />
                  <ScrollView style={{ maxHeight: 200 }}>
                    <Text style={{ fontFamily: 'monospace' }}>
                      {JSON.stringify(response.data, null, 2)}
                    </Text>
                  </ScrollView>
                </View>
              )} */}
            </View>
          </View>
        )}
      </View>

      <Portal>
        <Snackbar
          visible={snackbarVisible}
          onDismiss={() => setSnackbarVisible(false)}
          action={{
            label: 'Dismiss',
            onPress: () => setSnackbarVisible(false),
          }}
        >
          {snackbarMessage}
        </Snackbar>
      </Portal>
    </View>
  );
};

export default ApiViewer;