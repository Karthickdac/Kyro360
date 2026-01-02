import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.kyro360.app',
  appName: 'Kyro 360',
  webDir: 'dist/public',
  server: {
    androidScheme: 'https'
  }
};

export default config;
