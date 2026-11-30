import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ystream.app',
  appName: 'YStream',
  webDir: 'dist',
  server: { androidScheme: 'https' }
};

export default config;
