import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { Platform } from "react-native";

const SERVER_IP_KEY = "udv_server_ip";

const getDefaultIP = () => {
  if (Platform.OS === "android") {
    return "10.0.2.2";
  }
  return "192.168.0.220";
};

const api = axios.create({
  baseURL: `http://${getDefaultIP()}`,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

AsyncStorage.getItem(SERVER_IP_KEY).then((savedIP) => {
  if (savedIP) {
    api.defaults.baseURL = savedIP.startsWith("http")
      ? savedIP
      : `http://${savedIP}`;
  }
});

export const setServerIP = async (ip: string) => {
  const formattedURL = ip.startsWith("http") ? ip : `http://${ip}`;
  api.defaults.baseURL = formattedURL;
  await AsyncStorage.setItem(SERVER_IP_KEY, ip);
};

export const getServerIP = async () => {
  const savedIP = await AsyncStorage.getItem(SERVER_IP_KEY);
  return savedIP || getDefaultIP();
};

export default api;
