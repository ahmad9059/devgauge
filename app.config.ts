import type { ConfigContext, ExpoConfig } from 'expo/config';
import { version } from './package.json';

export default ({ config }: ConfigContext): ExpoConfig => {
  const environment = process.env.APP_VARIANT ?? 'development';
  if (!['development', 'preview', 'production'].includes(environment)) {
    throw new Error(`Unknown APP_VARIANT: ${environment}`);
  }
  const productionPackage = process.env.ANDROID_PACKAGE ?? 'app.devgauge';
  const marketingMode = process.env.DEVGAUGE_MARKETING === '1';
  if (marketingMode && environment !== 'preview') {
    throw new Error('Marketing capture mode requires APP_VARIANT=preview');
  }
  const artifact = process.env.ANDROID_ARTIFACT ?? 'phone';
  if (!['universal', 'phone'].includes(artifact)) {
    throw new Error(`Unknown ANDROID_ARTIFACT: ${artifact}`);
  }
  if (environment === 'production' && !productionPackage) {
    throw new Error('ANDROID_PACKAGE is required for a production build');
  }
  if (
    productionPackage &&
    !/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(productionPackage)
  ) {
    throw new Error(
      'ANDROID_PACKAGE must be a reverse-domain Android application ID',
    );
  }

  return {
    ...config,
    name: 'DevGauge',
    slug: 'devgauge',
    version,
    orientation: 'default',
    platforms: ['android'],
    icon: './assets/icon.png',
    scheme: 'devgauge',
    plugins: [
      [
        'expo-build-properties',
        {
          android: {
            enableMinifyInReleaseBuilds: true,
            enableShrinkResourcesInReleaseBuilds: true,
            // TaskManager discovers this class by name. R8 otherwise removes
            // it, preventing WorkManager from starting a killed app headlessly.
            extraProguardRules:
              '-keep class expo.modules.adapters.react.apploader.RNHeadlessAppLoader { *; }',
            // ARM64 phones plus x86_64 emulators, Chromebooks and tablets.
            buildArchs: ['arm64-v8a', 'x86_64'],
          },
        },
      ],
      // Firebase Analytics; the Android client config is copied by prebuild.
      '@react-native-firebase/app',
      'expo-font',
      'expo-notifications',
      'expo-background-task',
      // Required by the Expo Router config plugin in SDK 57+.
      'expo-router',
      // Google blocks OAuth inside app WebViews, so sign-in opens a Chrome
      // Custom Tab (expo-web-browser) and the code is pasted back.
      'expo-web-browser',
      // SQLCipher encrypts the local usage database; the key lives in SecureStore.
      ['expo-sqlite', { useSQLCipher: true }],
      // Excludes SecureStore ciphertext from Android backup.
      'expo-secure-store',
      [
        'expo-splash-screen',
        {
          image: './assets/splash-icon.png',
          resizeMode: 'contain',
          backgroundColor: '#000000',
        },
      ],
    ],
    extra: { appVariant: environment, marketingMode },
    android: {
      googleServicesFile: './google-services.json',
      package:
        environment === 'production'
          ? productionPackage
          : marketingMode
            ? 'app.devgauge.marketing'
            : `app.devgauge.${environment}`,
      // The Expo template and dev client add permissions this app never uses.
      // Play reviews special access, and DevGauge only needs network access,
      // notifications, vibration, wake locks and the biometric prompt.
      blockedPermissions: [
        'android.permission.SYSTEM_ALERT_WINDOW',
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.WRITE_EXTERNAL_STORAGE',
        // Analytics uses an app-instance id; advertising id is not needed.
        'com.google.android.gms.permission.AD_ID',
        'android.permission.ACCESS_ADSERVICES_AD_ID',
        'android.permission.ACCESS_ADSERVICES_ATTRIBUTION',
        'android.permission.ACCESS_ADSERVICES_TOPICS',
        'android.permission.ACCESS_ADSERVICES_CUSTOM_AUDIENCE',
      ],
      versionCode: 2,
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#000000',
        monochromeImage: './assets/monochrome-icon.png',
      },
    },
    experiments: { typedRoutes: true },
  };
};
