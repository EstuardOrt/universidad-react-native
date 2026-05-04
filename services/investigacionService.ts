import api from './api';
import { Proyecto } from '@/types/api';

export const investigacionService = {
  /**
   * Inicia un nuevo proyecto de investigación.
   */
  createProyecto: async (data: Proyecto): Promise<Proyecto> => {
    const response = await api.post<Proyecto>('/investigaciones', data);
    return response.data;
  },

  /**
   * Localiza investigaciones mediante título o ID de investigador.
   */
  searchProyectos: async (params: { titulo?: string; investigadorId?: number }): Promise<Proyecto[]> => {
    const response = await api.get<Proyecto[]>('/investigaciones', { params });
    return response.data;
  },

  /**
   * Integra nuevos colaboradores a un proyecto vigente.
   */
  addMiembroEquipo: async (proyectoId: number, investigadorAsociadoId: number): Promise<any> => {
    const response = await api.post(`/investigaciones/${proyectoId}/equipo`, {
      investigadorAsociadoId,
    });
    return response.data;
  },
};
