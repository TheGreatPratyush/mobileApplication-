import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Your Mac's current Wi-Fi / Local Network IP address
// Note: If you connect your phone & Mac to a different Wi-Fi, update this IP or rely on Expo's hostUri
const LOCAL_MACHINE_IP = '10.179.231.84';
const BACKEND_PORT = 5001;

const getBaseUrl = () => {
  // If running via Expo Go on a physical phone, Expo automatically detects the computer's IP
  const debuggerHost =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost ||
    Constants.manifest?.debuggerHost;

  if (debuggerHost) {
    const hostIp = debuggerHost.split(':')[0];
    if (hostIp && hostIp !== 'localhost' && hostIp !== '127.0.0.1') {
      return `http://${hostIp}:${BACKEND_PORT}/api`;
    }
  }

  // Physical Android phone or fallback
  if (Platform.OS === 'android') {
    return `http://${LOCAL_MACHINE_IP}:${BACKEND_PORT}/api`;
  }

  return `http://localhost:${BACKEND_PORT}/api`;
};

export const API_BASE_URL = getBaseUrl();
