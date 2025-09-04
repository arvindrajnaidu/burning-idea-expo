// import React, { createContext, useEffect, useState, useRef } from 'react';
// import mobileAds, {
//   MaxAdContentRating,
//   InterstitialAd,
//   AdEventType,
//   TestIds,
// } from 'react-native-google-mobile-ads';

// // Create a context to provide ad configuration
// const AdContext = createContext();

// const adUnitId = __DEV__
//   ? TestIds.INTERSTITIAL // Use TestIds.INTERSTITIAL for testing
//   : 'ca-app-pub-0822043114788208/1234567890'; // Replace with your interstitial ad unit ID

// export const AdProvider = ({ children }) => {
//   const [initialized, setInitialized] = useState(false);
//   const [loaded, setLoaded] = useState(false);
//   const interstitialAd = useRef(null); // Store the ad reference

//   useEffect(() => {
//     // Initialize Google Mobile Ads
//     mobileAds()
//       .setRequestConfiguration({
//         // Max ad content rating
//         maxAdContentRating: MaxAdContentRating.PG,
//         // Child-directed setting
//         tagForChildDirectedTreatment: true,
//         // Users under the age of consent
//         tagForUnderAgeOfConsent: true,
//       })
//       .then(() => {
//         console.log('Google Mobile Ads initialized.');
//         setInitialized(true);
//       });
//   }, []);

//   // Function to create and load a new interstitial ad
//   const createInterstitialAd = () => {
//     interstitialAd.current = InterstitialAd.createForAdRequest(adUnitId, {
//       keywords: ['fashion', 'clothing'],
//     });

//     // Listen for when the ad is loaded
//     interstitialAd.current.addAdEventListener(AdEventType.LOADED, () => {
//       setLoaded(true);
//       console.log('Interstitial ad loaded.');
//     });

//     // Listen for when the ad is closed, and reload a new one
//     interstitialAd.current.addAdEventListener(AdEventType.CLOSED, () => {
//       console.log('Interstitial ad closed.');
//       setLoaded(false); // Reset the loaded state
//       createInterstitialAd(); // Create and load a new ad after the current one is closed
//     });

//     // Load the interstitial ad
//     interstitialAd.current.load();
//   };

//   useEffect(() => {
//     if (initialized) {
//       createInterstitialAd(); // Create the first interstitial ad
//     }
//   }, [initialized]);

//   const showAd = async () => {
//     if (loaded && interstitialAd.current) {
//       console.log('Showing interstitial ad ...');
//       await interstitialAd.current.show();
//     } else {
//       console.log('Ad not loaded yet.');
//     }
//   };

//   return <AdContext.Provider value={{ showAd }}>{children}</AdContext.Provider>;
// };

// export const useAd = () => React.useContext(AdContext);
