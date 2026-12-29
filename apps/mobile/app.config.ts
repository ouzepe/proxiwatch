import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Identifiants d'application AdMob de TEST fournis par Google.
 * Remplacés par les vrais identifiants via les variables d'environnement en production.
 */
const ADMOB_TEST_APP_ID = {
  ios: 'ca-app-pub-3940256099942544~1458002511',
  android: 'ca-app-pub-3940256099942544~3347511713',
};

const BUNDLE_ID = process.env.APP_BUNDLE_ID || 'com.proxiwatch.app';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'ProxiWatch',
  slug: 'proxiwatch',
  scheme: 'proxiwatch',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  userInterfaceStyle: 'light',
  backgroundColor: '#EAF7F6',
  ios: {
    bundleIdentifier: BUNDLE_ID,
    supportsTablet: false,
    infoPlist: {
      NSFaceIDUsageDescription: 'ProxiWatch utilise Face ID pour ouvrir l’app sans mot de passe.',
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    package: BUNDLE_ID,
    adaptiveIcon: {
      foregroundImage: './assets/images/adaptive-icon.png',
      backgroundColor: '#2F68F5',
    },
    predictiveBackGestureEnabled: false,
  },
  plugins: [
    'expo-router',
    'expo-dev-client',
    'expo-secure-store',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#EAF7F6',
        image: './assets/images/splash-icon.png',
        imageWidth: 120,
      },
    ],
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'ProxiWatch utilise votre position pour vous montrer les alertes proches et la partager pendant une alerte SOS.',
        locationAlwaysAndWhenInUsePermission:
          'Pendant une alerte SOS, ProxiWatch partage votre position en continu, même écran verrouillé, jusqu’à ce que vous soyez en sécurité.',
        isIosBackgroundLocationEnabled: true,
        isAndroidBackgroundLocationEnabled: true,
        isAndroidForegroundServiceEnabled: true,
      },
    ],
    [
      'expo-notifications',
      {
        color: '#E5484D',
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission: 'ProxiWatch accède à vos photos pour illustrer une annonce de disparition.',
        cameraPermission: 'ProxiWatch utilise l’appareil photo pour illustrer une annonce de disparition.',
      },
    ],
    [
      'expo-local-authentication',
      {
        faceIDPermission: 'ProxiWatch utilise Face ID pour ouvrir l’app sans mot de passe.',
      },
    ],
    [
      'react-native-maps',
      {
        androidGoogleMapsApiKey: process.env.GOOGLE_MAPS_ANDROID_API_KEY || undefined,
      },
    ],
    [
      'react-native-google-mobile-ads',
      {
        iosAppId: process.env.ADMOB_IOS_APP_ID || ADMOB_TEST_APP_ID.ios,
        androidAppId: process.env.ADMOB_ANDROID_APP_ID || ADMOB_TEST_APP_ID.android,
        delayAppMeasurementInit: true,
        userTrackingUsageDescription:
          'Votre identifiant permet d’afficher des publicités plus pertinentes. ProxiWatch n’affiche jamais de publicité pendant une alerte.',
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    apiUrl: process.env.EXPO_PUBLIC_API_URL,
  },
});
