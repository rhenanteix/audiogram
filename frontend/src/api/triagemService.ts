import apiClient from './client';
import type {
  TriagemCreate,
  TriagemUpdate,
  TriagemCorrecao,
  TriagemResponse,
  TriagemListResponse,
} from '../types/triagem';

export const triagemService = {
  // Criar triagem
  async create(idPaciente: number, data: TriagemCreate): Promise<TriagemResponse> {
    const response = await apiClient.post<TriagemResponse>('/triagens', data, {
      params: { id_paciente: idPaciente },
    });
    return response.data;
  },

  // Listar triagens de um paciente
  async listByPaciente(idPaciente: number, flAtivo = 1): Promise<TriagemListResponse[]> {
    const response = await apiClient.get<TriagemListResponse[]>(`/triagens/paciente/${idPaciente}`, {
      params: { fl_ativo: flAtivo },
    });
    return response.data;
  },

  // Obter triagem por ID
  async getById(idTriagem: number): Promise<TriagemResponse> {
    const response = await apiClient.get<TriagemResponse>(`/triagens/${idTriagem}`);
    return response.data;
  },

  // Atualizar triagem
  async update(idTriagem: number, data: TriagemUpdate): Promise<TriagemResponse> {
    const response = await apiClient.patch<TriagemResponse>(`/triagens/${idTriagem}`, data);
    return response.data;
  },

  // Corrigir triagem (criar nova versão)
  async corrigir(idTriagem: number, data: TriagemCorrecao): Promise<TriagemResponse> {
    const response = await apiClient.post<TriagemResponse>(`/triagens/${idTriagem}/corrigir`, data);
    return response.data;
  },

  // Arquivar triagem
  async delete(idTriagem: number): Promise<void> {
    await apiClient.delete(`/triagens/${idTriagem}`);
  },
};

export default triagemService;