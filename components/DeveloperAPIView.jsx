import React from 'react';
import {View} from 'react-native';
import ApiViewer from './api/APIViewer';
import {Provider as PaperProvider} from 'react-native-paper';
// Make sure to use NativeWind's className prop
const DeveloperAPIView = ({
  lastRunId,
  bucketName = 'burningidea/static-assets',
}) => {
  if (!lastRunId) {
    return null;
  }

  return (
    <View className="flex-1">
      <PaperProvider>
        <ApiViewer
          yamlUrl={`https://storage.googleapis.com/${bucketName}/${lastRunId}/api.yaml`}
          className="flex-1 p-2" // Tailwind padding applied here
        />
      </PaperProvider>
    </View>
  );
};

export default DeveloperAPIView;
