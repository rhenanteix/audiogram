import apiClient from './client';
import type {
  ImitanciometriaCreate,
  ImitanciometriaUpdate,
  ImitanciometriaCorrecao,
  ImitanciometriaResponse,
  ImitanciometriaListResponse,
} from '../types/imitanciometria';

export const imitanciometriaService = {
  // Criar imitanciometria
  async create(idPaciente: number, data: ImitanciometriaCreate): Promise<ImitanciometriaResponse> {
    const response = await apiClient.post<ImitanciometriaResponse>('/imitanciometrias', data, {
      params: { id_paciente: idPaciente },
    });
    return response.data;
  },

  // Listar imitanciometrias de um paciente
  async listByPaciente(idPaciente: number, flAtivo = 1): Promise<ImitanciometriaListResponse[]> {
    const response = await apiClient.get<ImitanciometriaListResponse[]>(`/imitanciometrias/paciente/${idPaciente}`, {
      params: { fl_ativo: flAtivo },
    });
    return response.data;
  },

  // Obter imitanciometria por ID
  async getById(idImitanciometria: number): Promise<ImitanciometriaResponse> {
    const response = await apiClient.get<ImitanciometriaResponse>(`/imitanciometrias/${idImitanciometria}`);
    return response.data;
  },

  // Atualizar imitanciometria
  async update(idImitanciometria: number, data: ImitanciometriaUpdate): Promise<ImitanciometriaResponse> {
    const response = await apiClient.patch<ImitanciometriaResponse>(`/imitanciometrias/${idImitanciometria}`, data);
    return response.data;
  },

  // Corrigir imitanciometria (criar nova versão)
  async corrigir(idImitanciometria: number, data: ImitanciometriaCorrecao): Promise<ImitanciometriaResponse> {
    const response = await apiClient.post<ImitanciometriaResponse>(`/imitanciometrias/${idImitanciometria}/corrigir`, data);
    return response.data;
  },

  // Arquivar imitanciometria
  async delete(idImitanciometria: number): Promise<void> {
    await apiClient.delete(`/imitanciometrias/${idImitanciometria}`);
  },
};

export default imitanciometriaService;