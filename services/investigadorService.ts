import api from './api';
import { Investigador, Titulo } from '@/types/api';

export const investigadorService = {
  /**
   * Registra a un nuevo investigador con sus títulos iniciales.
   */
  createInvestigador: async (data: Investigador): Promise<Investigador> => {
    const response = await api.post<Investigador>('/investigadores', data);
    return response.data;
  },

  /**
   * Localiza un investigador mediante su CUI.
   */
  getInvestigadorByCUI: async (cui: string): Promise<Investigador> => {
    const response = await api.get<Investigador>(`/investigadores/cui/${cui}`);
    return response.data;
  },

  /**
   * Obtiene todos los investigadores.
   */
  getAllInvestigadores: async (): Promise<Investigador[]> => {
    const response = await api.get<Investigador[]>('/investigadores');
    return response.data || [];
  },

  /**
   * Obtiene investigadores filtrados por facultad.
   */
  getInvestigadoresByFacultad: async (facultadId: number): Promise<Investigador[]> => {
    const response = await api.get<Investigador[]>('/investigadores', { params: { facultadId } });
    
    // Filtro de seguridad en el cliente por si la API no implementa el filtrado por query param
    const data = response.data || [];
    if (Array.isArray(data)) {
      return data.filter((inv) => Number(inv.facultadId) === facultadId);
    }
    return data;
  },

  /**
   * Registra nuevas acreditaciones académicas a un investigador existente.
   */
  addTitulo: async (cui: string, titulo: Titulo): Promise<Titulo> => {
    const response = await api.post<Titulo>(`/investigadores/cui/${cui}/titulos`, titulo);
    return response.data;
  },

  /**
   * Actualiza los datos de un investigador existente.
   */
  updateInvestigador: async (id: number, data: Investigador): Promise<Investigador> => {
    const response = await api.put<Investigador>(`/investigadores/${id}`, data);
    return response.data;
  },
};
