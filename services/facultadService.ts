import { Carrera, Facultad } from "@/types/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import api from "./api";

const CACHE_KEY = "udv_facultades_cache";
const CACHE_EXPIRATION = 1000 * 60 * 60 * 24; // 24 horas

export const facultadService = {
  getFacultades: async (
    onBackgroundUpdate?: (data: Facultad[]) => void,
  ): Promise<Facultad[]> => {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);

        facultadService
          ._fetchAndCacheFacultades()
          .then((freshData) => {
            if (onBackgroundUpdate) onBackgroundUpdate(freshData);
          })
          .catch((err) =>
            console.error(
              "Error en actualización de fondo de facultades:",
              err,
            ),
          );

        return data;
      }
    } catch (error) {
      console.error("Error al leer la caché de facultades:", error);
    }

    return await facultadService._fetchAndCacheFacultades();
  },

  _fetchAndCacheFacultades: async (): Promise<Facultad[]> => {
    const response = await api.get<Facultad[]>("/facultades");
    const data = response.data;
    try {
      await AsyncStorage.setItem(
        CACHE_KEY,
        JSON.stringify({
          data,
          timestamp: Date.now(),
        }),
      );
    } catch (error) {
      console.error("Error al guardar facultades en caché:", error);
    }
    return data;
  },

  createFacultad: async (data: Facultad): Promise<Facultad> => {
    const response = await api.post<Facultad>("/facultades", data);
    return response.data;
  },

  getFacultadById: async (id: number): Promise<Facultad> => {
    const response = await api.get<Facultad>(`/facultades/${id}`);
    return response.data;
  },

  getCarrerasByFacultad: async (facultadId: number): Promise<Carrera[]> => {
    const response = await api.get<Carrera[]>(
      `/facultades/${facultadId}/carreras`,
    );
    return response.data;
  },

  createCarrera: async (data: Carrera): Promise<Carrera> => {
    const response = await api.post<Carrera>("/carreras", data);
    return response.data;
  },

  updateFacultad: async (id: number, data: Facultad): Promise<Facultad> => {
    const response = await api.put<Facultad>(`/facultades/${id}`, data);
    return response.data;
  },

  updateCarrera: async (id: number, data: Carrera): Promise<Carrera> => {
    const response = await api.put<Carrera>(`/carreras/${id}`, data);
    return response.data;
  },
};
