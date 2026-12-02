export interface LeadPayload {
  name: string
  email: string
  company: string
  interest: string
  message?: string
  consent: boolean
}

export interface SubmitResult {
  ok: boolean
  message?: string
}

/**
 * Envio do lead (pedido de demonstração / contato).
 *
 * TODO: plugar no backend / CRM real. Não há endpoint definido — este
 * placeholder apenas simula o envio para permitir o fluxo de UI.
 */
export async function submitLead(payload: LeadPayload): Promise<SubmitResult> {
  // TODO: substituir por chamada real, ex.:
  //   const { data } = await client.post('/api/leads', payload)
  //   return { ok: true }
  void payload
  await new Promise((resolve) => setTimeout(resolve, 600))
  return { ok: true }
}