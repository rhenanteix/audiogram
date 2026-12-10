import apiClient from './client'
import type { ContatoCreate, ContatoResponse } from '@/types/contato'

export const contatoService = {
  async criar(data: ContatoCreate): Promise<ContatoResponse> {
    const response = await apiClient.post<ContatoResponse>('/contato', data)
    return response.data
  },
}

export default contatoService
