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
   * Localiza investigaciones mediante título, ID de investigador o ID de facultad.
   */
  searchProyectos: async (params: { titulo?: string; investigadorId?: number; facultadId?: number }): Promise<Proyecto[]> => {
    const response = await api.get<Proyecto[]>('/investigaciones', { params });
    
    let data = response.data || [];
    
    // Filtro de seguridad en el cliente si la API devuelve todo sin filtrar
    if (Array.isArray(data)) {
      if (params.titulo) {
        const query = params.titulo.toLowerCase();
        data = data.filter(p => p.titulo.toLowerCase().includes(query));
      }
      
      if (params.facultadId) {
        data = data.filter(p => Number(p.facultadId) === params.facultadId);
      }

      if (params.investigadorId) {
        // Un investigador puede ser el responsable o estar en el equipo de trabajo
        data = data.filter(p => 
          Number(p.investigadorResponsableId) === params.investigadorId ||
          (p.equipoTrabajo && p.equipoTrabajo.some(miembro => Number(miembro.investigadorAsociadoId) === params.investigadorId))
        );
      }
    }
    
    return data;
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
