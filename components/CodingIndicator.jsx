import React, {useState, useRef} from 'react';
import {Platform, View} from 'react-native';
// import {
//   BannerAd,
//   BannerAdSize,
//   TestIds,
//   useForeground,
// } from 'react-native-google-mobile-ads';
import {ActivityIndicator, Text} from 'react-native-paper';

// const adUnitId = __DEV__
//   ? TestIds.ADAPTIVE_BANNER
//   : 'ca-app-pub-0822043114788208/5806307164';

//   const adUnitId = 'ca-app-pub-0822043114788208/7120222981';

function BannerAdView() {
  const bannerRef = useRef(null);

  // (iOS) WKWebView can terminate if app is in a "suspended state", resulting in an empty banner when app returns to foreground.
  // Therefore it's advised to "manually" request a new ad when the app is foregrounded (https://groups.google.com/g/google-admob-ads-sdk/c/rwBpqOUr8m8).
  // useForeground(() => {
  //   Platform.OS === 'ios' && bannerRef.current?.load();
  // });

  return (
    <View className="flex-1 items-center">
      {/* <Text className="text-2xl text-center mt-24">Building and deploying ...</Text> */}
      <ActivityIndicator
        className="mt-24"
        animating={true}
        size={'large'}
        color={'lightblue'}
        />

      {/* <BannerAd
        ref={bannerRef}
        unitId={adUnitId}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
      /> */}
    </View>
  );
}

export default BannerAdView;
