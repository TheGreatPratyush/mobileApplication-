import { Platform } from 'react-native';

// In Android emulator: 10.0.2.2 points to host machine
// In iOS simulator / macOS: localhost / 127.0.0.1
// For physical devices on local WiFi: replace with host IP e.g. 'http://192.168.1.100:5001/api'
const getBaseUrl = () => {
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5001/api';
  }
  return 'http://localhost:5001/api';
};

export const API_BASE_URL = getBaseUrl();
