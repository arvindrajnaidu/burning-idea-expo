// import {useEffect, useState, useRef} from 'react';
// import mobileAds, {
//   MaxAdContentRating,
//   InterstitialAd,
//   BannerAd,
//   AdEventType,
//   TestIds,
// } from 'react-native-google-mobile-ads';
// import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

// const adUnitId = __DEV__
//   ? TestIds.INTERSTITIAL
//   : 'ca-app-pub-0822043114788208/2914341553';


// const COOLDOWN_PERIOD = 3 * 60 * 1000; // 1 minute in milliseconds

// const useInterstitialAd = () => {
//   const [initialized, setInitialized] = useState(false);
//   const [isLoaded, setIsLoaded] = useState(false);
//   const interstitialAd = useRef(null);
//   const lastShowTime = useRef(0);
//   const isCoolingDown = useRef(false);
//   const [isTrackingAllowed, setIsTrackingAllowed] = useState(false);

//   // Initialize Google Mobile Ads
//   useEffect(() => {
//     async function setup () {
//       const result = await check(PERMISSIONS.IOS.APP_TRACKING_TRANSPARENCY);
//       if (result === RESULTS.DENIED || result === RESULTS.UNAVAILABLE) {
//         // The permission has not been requested, so request it.
//         const requestResult = await request(PERMISSIONS.IOS.APP_TRACKING_TRANSPARENCY);
//         if (requestResult === RESULTS.GRANTED) {
//           setIsTrackingAllowed(true);
//         } else {
//           setIsTrackingAllowed(false);
//         }
//       }
//       const adapterStatuses = await mobileAds().initialize();
//       setInitialized(true);
//     }
//     setup();
//   }, []);

//   useEffect(() => {
//     if (!initialized) {
//       return;
//     }

//     interstitialAd.current = InterstitialAd.createForAdRequest(adUnitId, {
//       requestNonPersonalizedAdsOnly: !isTrackingAllowed,
//       keywords: ['fashion', 'clothing'],
//       maxAdContentRating: MaxAdContentRating.PG,
//     });

//     const loadUnsub = interstitialAd.current.addAdEventListener(
//       AdEventType.LOADED,
//       () => {
//         console.log('FINALLY --- Interstitial ad loaded.');
//         setIsLoaded(true);
//       },
//     );

//     const errorUnsub = interstitialAd.current.addAdEventListener(
//       AdEventType.ERROR,
//       () => {
//         console.log('ERROR --- Interstitial ad errored.');
//         setIsLoaded(false);
//         // Reset cooldown on error
//         isCoolingDown.current = false;
//       },
//     );

//     const closedUnsub = interstitialAd.current.addAdEventListener(
//       AdEventType.CLOSED,
//       () => {
//         console.log('Ad closed --- Loading next interstitial ad.');
//         setIsLoaded(false);
//         // Start cooldown period when ad is closed
//         lastShowTime.current = Date.now();
//         isCoolingDown.current = true;
        
//         // Set a timeout to reset the cooldown
//         setTimeout(() => {
//           isCoolingDown.current = false;
//         }, COOLDOWN_PERIOD);
        
//         // Load the next ad
//         interstitialAd.current.load();
//       },
//     );    

//     console.log('Creating interstitial ad ...');
//     interstitialAd.current.load();

//     return () => {
//       console.log('Cleaning up event listeners');
//       loadUnsub();
//       errorUnsub();
//       closedUnsub();
//     };
//   }, [initialized]);

//   const showAd = async () => {
//     // Check if we're in the cooldown period
//     const timeSinceLastShow = Date.now() - lastShowTime.current;
    
//     if (isCoolingDown.current) {
//       console.log(`Ad in cooldown. ${Math.ceil((COOLDOWN_PERIOD - timeSinceLastShow) / 1000)} seconds remaining.`);
//       return; // Do nothing if in cooldown
//     }

//     if (isLoaded && interstitialAd.current) {
//       console.log('Showing interstitial ad ...');
//       await interstitialAd.current.show();
//     } else {
//       console.log('Interstitial ad not loaded yet.');
//     }
//   };

//   return {
//     showAd,
//     isLoaded,
//   };
// };

// export default useInterstitialAd;
