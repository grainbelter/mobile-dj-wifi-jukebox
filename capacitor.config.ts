import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.musicqueue.app',
  appName: 'Mobile DJ - WiFi Jukebox',
  webDir: 'dist/public',
  server: {
    androidScheme: 'http',
    iosScheme: 'http',
    allowNavigation: ['*'],
    hostname: 'app.localhost'
  },
  plugins: {
    Filesystem: {
      androidRequestAllFilesAccess: true,
      iosUsesNonExemptEncryption: false
    },
    CapacitorHttp: {
      enabled: true
    }
  },
  android: {
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: true,
    loggingBehavior: 'debug'
  },
  ios: {
    scheme: 'Mobile DJ',
    contentInset: 'automatic'
  }
};

export default config;
