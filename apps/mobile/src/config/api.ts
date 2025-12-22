/**
 * API Configuration
 * 
 * In iOS Simulator, `localhost` refers to the simulator itself, not your computer.
 * Use your computer's local IP address instead (e.g., http://192.168.1.5:3001)
 * 
 * Find your IP:
 * - macOS: `ipconfig getifaddr en0`
 * - Linux: `hostname -I | awk '{print $1}'`
 */
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';

/**
 * Checks if we're likely running in iOS Simulator
 * and warns about localhost issues
 */
export function getApiUrl(): string {
  const url = API_URL;
  
  // Warn in development if using localhost on iOS
  if (__DEV__ && url.includes('localhost')) {
    console.warn(
      '⚠️  API_URL is using localhost. This may not work in iOS Simulator.\n' +
      'Consider using your computer\'s local IP address instead:\n' +
      'EXPO_PUBLIC_API_URL=http://YOUR_IP:3001'
    );
  }
  
  return url;
}

