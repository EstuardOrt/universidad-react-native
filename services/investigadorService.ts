import { Investigador, Titulo } from "@/types/api";
import api from "./api";

export const investigadorService = {
  createInvestigador: async (data: Investigador): Promise<Investigador> => {
    const response = await api.post<Investigador>("/investigadores", data);
    return response.data;
  },

  getInvestigadorByCUI: async (cui: string): Promise<Investigador> => {
    const response = await api.get<Investigador>(`/investigadores/cui/${cui}`);
    return response.data;
  },

  getAllInvestigadores: async (): Promise<Investigador[]> => {
    const response = await api.get<Investigador[]>("/investigadores");
    return response.data || [];
  },

  getInvestigadoresByFacultad: async (
    facultadId: number,
  ): Promise<Investigador[]> => {
    const response = await api.get<Investigador[]>("/investigadores", {
      params: { facultadId },
    });

    const data = response.data || [];
    if (Array.isArray(data)) {
      return data.filter((inv) => Number(inv.facultadId) === facultadId);
    }
    return data;
  },

  addTitulo: async (cui: string, titulo: Titulo): Promise<Titulo> => {
    const response = await api.post<Titulo>(
      `/investigadores/cui/${cui}/titulos`,
      titulo,
    );
    return response.data;
  },

  updateInvestigador: async (
    id: number,
    data: Investigador,
  ): Promise<Investigador> => {
    const response = await api.put<Investigador>(`/investigadores/${id}`, data);
    return response.data;
  },
};
