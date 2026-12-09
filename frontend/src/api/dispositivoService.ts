import apiClient from './client'
import type {
  AdaptacaoCreate,
  AdaptacaoUpdate,
  AdaptacaoResponse,
  AcompanhamentoSubjetivoCreate,
  AcompanhamentoSubjetivoResponse,
  AjusteCreate,
  AjusteResponse,
  AplicacaoQuestionarioCreate,
  AplicacaoQuestionarioResponse,
  DevolucaoCreate,
  DevolucaoResponse,
  DispositivoCreate,
  DispositivoUpdate,
  DispositivoResponse,
  DispositivoListResponse,
  DispositivoStatusUpdate,
  HistoricoStatusDispositivoResponse,
  QuestionarioCreate,
  QuestionarioResponse,
  RevisaoCreate,
  RevisaoUpdate,
  RevisaoResponse,
  RespostaQuestionarioCreate,
  RespostaQuestionarioResponse,
} from '@/types/dispositivos'

export const dispositivoService = {
  // ── Dispositivos ────────────────────────────────────────────────────────────

  async criar(idPaciente: number, data: DispositivoCreate): Promise<DispositivoResponse> {
    const response = await apiClient.post<DispositivoResponse>('/dispositivos', data, {
      params: { id_paciente: idPaciente },
    })
    return response.data
  },

  async listarPorPaciente(idPaciente: number, flAtivo = 1): Promise<DispositivoListResponse[]> {
    const response = await apiClient.get<DispositivoListResponse[]>(
      `/dispositivos/paciente/${idPaciente}`,
      { params: { fl_ativo: flAtivo } },
    )
    return response.data
  },

  async obter(idDispositivo: number): Promise<DispositivoResponse> {
    const response = await apiClient.get<DispositivoResponse>(`/dispositivos/${idDispositivo}`)
    return response.data
  },

  async atualizar(idDispositivo: number, data: DispositivoUpdate): Promise<DispositivoResponse> {
    const response = await apiClient.patch<DispositivoResponse>(
      `/dispositivos/${idDispositivo}`,
      data,
    )
    return response.data
  },

  async alteraStatus(
    idDispositivo: number,
    data: DispositivoStatusUpdate,
  ): Promise<DispositivoResponse> {
    const response = await apiClient.patch<DispositivoResponse>(
      `/dispositivos/${idDispositivo}/status`,
      data,
    )
    return response.data
  },

  async historicoStatus(idDispositivo: number): Promise<HistoricoStatusDispositivoResponse[]> {
    const response = await apiClient.get<HistoricoStatusDispositivoResponse[]>(
      `/dispositivos/${idDispositivo}/historico`,
    )
    return response.data
  },

  async arquivar(idDispositivo: number): Promise<void> {
    await apiClient.delete(`/dispositivos/${idDispositivo}`)
  },

  // ── Adaptações ──────────────────────────────────────────────────────────────

  async criarAdaptacao(idPaciente: number, data: AdaptacaoCreate): Promise<AdaptacaoResponse> {
    const response = await apiClient.post<AdaptacaoResponse>(
      '/dispositivos/adaptacoes',
      data,
      { params: { id_paciente: idPaciente } },
    )
    return response.data
  },

  async listarAdaptacoesPorPaciente(idPaciente: number): Promise<AdaptacaoResponse[]> {
    const response = await apiClient.get<AdaptacaoResponse[]>(
      `/dispositivos/adaptacoes/paciente/${idPaciente}`,
    )
    return response.data
  },

  async obterAdaptacao(idAdaptacao: number): Promise<AdaptacaoResponse> {
    const response = await apiClient.get<AdaptacaoResponse>(
      `/dispositivos/adaptacoes/${idAdaptacao}`,
    )
    return response.data
  },

  async atualizarAdaptacao(
    idAdaptacao: number,
    data: AdaptacaoUpdate,
  ): Promise<AdaptacaoResponse> {
    const response = await apiClient.patch<AdaptacaoResponse>(
      `/dispositivos/adaptacoes/${idAdaptacao}`,
      data,
    )
    return response.data
  },

  // ── Ajustes ─────────────────────────────────────────────────────────────────

  async criarAjuste(idPaciente: number, data: AjusteCreate): Promise<AjusteResponse> {
    const response = await apiClient.post<AjusteResponse>(
      '/dispositivos/ajustes',
      data,
      { params: { id_paciente: idPaciente } },
    )
    return response.data
  },

  async listarAjustesPorDispositivo(idDispositivo: number): Promise<AjusteResponse[]> {
    const response = await apiClient.get<AjusteResponse[]>(
      `/dispositivos/ajustes/dispositivo/${idDispositivo}`,
    )
    return response.data
  },

  // ── Devoluções ──────────────────────────────────────────────────────────────

  async criarDevolucao(idPaciente: number, data: DevolucaoCreate): Promise<DevolucaoResponse> {
    const response = await apiClient.post<DevolucaoResponse>(
      '/dispositivos/devolucoes',
      data,
      { params: { id_paciente: idPaciente } },
    )
    return response.data
  },

  // ── Acompanhamentos Subjetivos ──────────────────────────────────────────────

  async criarAcompanhamento(
    idPaciente: number,
    data: AcompanhamentoSubjetivoCreate,
  ): Promise<AcompanhamentoSubjetivoResponse> {
    const response = await apiClient.post<AcompanhamentoSubjetivoResponse>(
      '/dispositivos/acompanhamentos',
      data,
      { params: { id_paciente: idPaciente } },
    )
    return response.data
  },

  async listarAcompanhamentosPorPaciente(
    idPaciente: number,
  ): Promise<AcompanhamentoSubjetivoResponse[]> {
    const response = await apiClient.get<AcompanhamentoSubjetivoResponse[]>(
      `/dispositivos/acompanhamentos/paciente/${idPaciente}`,
    )
    return response.data
  },

  // ── Questionários ───────────────────────────────────────────────────────────

  async criarQuestionario(data: QuestionarioCreate): Promise<QuestionarioResponse> {
    const response = await apiClient.post<QuestionarioResponse>(
      '/dispositivos/questionarios',
      data,
    )
    return response.data
  },

  async listarQuestionarios(): Promise<QuestionarioResponse[]> {
    const response = await apiClient.get<QuestionarioResponse[]>('/dispositivos/questionarios')
    return response.data
  },

  async criarAplicacaoQuestionario(
    idPaciente: number,
    data: AplicacaoQuestionarioCreate,
  ): Promise<AplicacaoQuestionarioResponse> {
    const response = await apiClient.post<AplicacaoQuestionarioResponse>(
      '/dispositivos/aplicacoes-questionario',
      data,
      { params: { id_paciente: idPaciente } },
    )
    return response.data
  },

  async criarRespostasQuestionario(
    respostas: RespostaQuestionarioCreate[],
    idAplicacao: number,
  ): Promise<void> {
    await apiClient.post('/dispositivos/respostas-questionario', respostas, {
      params: { id_aplicacao: idAplicacao },
    })
  },

  async listarAplicacoesQuestionarioPorPaciente(
    idPaciente: number,
  ): Promise<AplicacaoQuestionarioResponse[]> {
    const response = await apiClient.get<AplicacaoQuestionarioResponse[]>(
      `/dispositivos/aplicacoes-questionario/paciente/${idPaciente}`,
    )
    return response.data
  },

  async listarRespostasQuestionario(
    idAplicacao: number,
  ): Promise<RespostaQuestionarioResponse[]> {
    const response = await apiClient.get<RespostaQuestionarioResponse[]>(
      `/dispositivos/respostas-questionario/${idAplicacao}`,
    )
    return response.data
  },

  // ── Revisões ────────────────────────────────────────────────────────────────

  async criarRevisao(idPaciente: number, data: RevisaoCreate): Promise<RevisaoResponse> {
    const response = await apiClient.post<RevisaoResponse>(
      '/dispositivos/revisoes',
      data,
      { params: { id_paciente: idPaciente } },
    )
    return response.data
  },

  async listarRevisoesPorPaciente(idPaciente: number): Promise<RevisaoResponse[]> {
    const response = await apiClient.get<RevisaoResponse[]>(
      `/dispositivos/revisoes/paciente/${idPaciente}`,
    )
    return response.data
  },

  async atualizarRevisao(idRevisao: number, data: RevisaoUpdate): Promise<RevisaoResponse> {
    const response = await apiClient.patch<RevisaoResponse>(
      `/dispositivos/revisoes/${idRevisao}`,
      data,
    )
    return response.data
  },
}

export default dispositivoService
