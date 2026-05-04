import axios from 'axios';
import { Platform } from 'react-native';

const getBaseURL = () => {
  // 192.168.0.220 es la IP local de tu máquina para dispositivos físicos
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2'; // Emulador Android
  }
  // Cambiamos localhost por la IP para que el iPhone físico pueda conectarse
  return 'http://192.168.0.220'; 
};

const api = axios.create({
  baseURL: getBaseURL(),
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
