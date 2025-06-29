import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.musicqueue.app',
  appName: 'Music Queue Server',
  webDir: 'dist/public',
  server: {
    androidScheme: 'http',
    allowNavigation: ['*']
  },
  plugins: {
    Filesystem: {
      androidRequestAllFilesAccess: true
    }
  },
  android: {
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: true
  }
};

export default config;
