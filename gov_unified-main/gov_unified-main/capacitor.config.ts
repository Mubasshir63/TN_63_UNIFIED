import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'in.gov.tn.unified',
  appName: 'Unified',
  webDir: 'dist',
  backgroundColor: '#FFF3CF',
  server: {
    // The app is served from https://localhost inside the Android WebView.
    // Add that origin to ALLOWED_ORIGINS on the backend (already allowed by default).
    androidScheme: 'https',
  },
  plugins: {
    SystemBars: { insetsHandling: 'native' },
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
