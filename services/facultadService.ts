import api from './api';
import { Facultad, Carrera } from '@/types/api';

export const facultadService = {
  /**
   * Obtiene el catálogo completo de facultades.
   */
  getFacultades: async (): Promise<Facultad[]> => {
    const response = await api.get<Facultad[]>('/facultades');
    return response.data;
  },

  /**
   * Registra una nueva facultad.
   */
  createFacultad: async (data: Facultad): Promise<Facultad> => {
    const response = await api.post<Facultad>('/facultades', data);
    return response.data;
  },

  /**
   * Obtiene una facultad específica por su ID.
   */
  getFacultadById: async (id: number): Promise<Facultad> => {
    const response = await api.get<Facultad>(`/facultades/${id}`);
    return response.data;
  },

  /**
   * Recupera las carreras vinculadas a una facultad específica.
   */
  getCarrerasByFacultad: async (facultadId: number): Promise<Carrera[]> => {
    const response = await api.get<Carrera[]>(`/facultades/${facultadId}/carreras`);
    return response.data;
  },

  /**
   * Registra una nueva carrera profesional.
   */
  createCarrera: async (data: Carrera): Promise<Carrera> => {
    const response = await api.post<Carrera>('/carreras', data);
    return response.data;
  },

  /**
   * Actualiza los datos de una facultad existente.
   */
  updateFacultad: async (id: number, data: Facultad): Promise<Facultad> => {
    const response = await api.put<Facultad>(`/facultades/${id}`, data);
    return response.data;
  },

  /**
   * Actualiza los datos de una carrera existente.
   */
  updateCarrera: async (id: number, data: Carrera): Promise<Carrera> => {
    const response = await api.put<Carrera>(`/carreras/${id}`, data);
    return response.data;
  },
};
