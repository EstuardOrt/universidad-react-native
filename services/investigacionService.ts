import { Proyecto } from "@/types/api";
import api from "./api";

export const investigacionService = {
  createProyecto: async (data: Proyecto): Promise<Proyecto> => {
    const response = await api.post<Proyecto>("/investigaciones", data);
    return response.data;
  },

  searchProyectos: async (params: {
    titulo?: string;
    investigadorId?: number;
    facultadId?: number;
  }): Promise<Proyecto[]> => {
    const response = await api.get<Proyecto[]>("/investigaciones", { params });

    let data = response.data || [];

    if (Array.isArray(data)) {
      if (params.titulo) {
        const query = params.titulo.toLowerCase();
        data = data.filter((p) => p.titulo.toLowerCase().includes(query));
      }

      if (params.facultadId) {
        data = data.filter((p) => Number(p.facultadId) === params.facultadId);
      }

      if (params.investigadorId) {
        data = data.filter(
          (p) =>
            Number(p.investigadorResponsableId) === params.investigadorId ||
            (p.equipoTrabajo &&
              p.equipoTrabajo.some(
                (miembro) =>
                  Number(miembro.investigadorAsociadoId) ===
                  params.investigadorId,
              )),
        );
      }
    }

    return data;
  },

  addMiembroEquipo: async (
    proyectoId: number,
    investigadorAsociadoId: number,
  ): Promise<any> => {
    const response = await api.post(`/investigaciones/${proyectoId}/equipo`, {
      investigadorAsociadoId,
    });
    return response.data;
  },
};
