import React, {useEffect, useState, useRef} from 'react';
import {View, Button, Text} from 'react-native';
import mobileAds, {
  MaxAdContentRating,
  InterstitialAd,
  AdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';

const adUnitId = __DEV__
  ? TestIds.INTERSTITIAL // Use TestIds.INTERSTITIAL for testing
  : 'ca-app-pub-0822043114788208/1234567890'; // Replace with your interstitial ad unit ID

// const adUnitId = 'ca-app-pub-0822043114788208/1234567890'; // Replace with your interstitial ad unit ID

const AdScreen = () => {
  const [initialized, setInitialized] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const interstitialAd = useRef(null); // Store the ad reference

  useEffect(() => {
    // Initialize Google Mobile Ads
    mobileAds()
      .setRequestConfiguration({
        // Max ad content rating
        maxAdContentRating: MaxAdContentRating.PG,
        // Child-directed setting
        tagForChildDirectedTreatment: true,
        // Users under the age of consent
        tagForUnderAgeOfConsent: true,
      })
      .then(() => {
        console.log('Google Mobile Ads initialized.');
        setInitialized(true);
      });
  }, []);

  // Function to create and load a new interstitial ad
  const createInterstitialAd = () => {
    interstitialAd.current = InterstitialAd.createForAdRequest(adUnitId, {
      keywords: ['fashion', 'clothing'],
    });

    // Listen for when the ad is loaded
    interstitialAd.current.addAdEventListener(AdEventType.LOADED, () => {
      setLoaded(true);
      console.log('Interstitial ad loaded.');
    });

    // Listen for when the ad is closed, and reload a new one
    interstitialAd.current.addAdEventListener(AdEventType.CLOSED, () => {
      console.log('Interstitial ad closed.');
      setLoaded(false); // Reset the loaded state
      createInterstitialAd(); // Create and load a new ad after the current one is closed
    });

    console.log('Loading interstitial ad ...');
    // Load the interstitial ad
    interstitialAd.current.load();
  };

  useEffect(() => {
    if (initialized) {
      console.log('Creating interstitial ad ...');
      createInterstitialAd(); // Create the first interstitial ad
    }
  }, [initialized]);

  useEffect(() => {
    if (loaded) {
      console.log('Showing interstitial ad ...');
      interstitialAd.current.show();
    }
  }, [loaded]);

  const showAd = async () => {
    if (loaded && interstitialAd.current) {
      console.log('Showing interstitial ad ...');
      await interstitialAd.current.show();
    } else {
      console.log('Ad not loaded yet.');
    }
  };

  return (
    <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
      <Text>Interstitial Ad Screen</Text>
    </View>
  );
};

export default AdScreen;
