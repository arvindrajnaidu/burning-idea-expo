import React from 'react';
import {View} from 'react-native';
import {WebView} from 'react-native-webview/src';

// Make sure to use NativeWind's className prop
const DeveloperWebView = ({
  lastRunId,
  bucketName = 'burningidea/static-assets',
  type,
}) => {
  if (!lastRunId) {
    return null;
  }
  let fileName = 'index.html';
  if (type === 'api') {
    fileName = 'docs.html';
  }
  console.log(`https://storage.googleapis.com/${bucketName}/${lastRunId}/${fileName}`);
  return (
    <View className="flex-1">
      {/* WebView with Tailwind padding */}
      <WebView
        pullToRefreshEnabled={true}
        source={{
          uri: `https://storage.googleapis.com/${bucketName}/${lastRunId}/${fileName}`,
        }}
        className="flex-1 p-2" // Tailwind padding applied here
      />
    </View>
  );
};

export default DeveloperWebView;
