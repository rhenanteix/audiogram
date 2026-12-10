/** Domínios de e-mail pessoal — a landing é B2B e só aceita e-mail corporativo. */
export const DOMINIOS_PESSOAIS = [
  'gmail.com',
  'googlemail.com',
  'hotmail.com',
  'outlook.com',
  'live.com',
  'msn.com',
  'yahoo.com',
  'yahoo.com.br',
  'icloud.com',
  'me.com',
  'mac.com',
  'proton.me',
  'protonmail.com',
  'bol.com.br',
  'uol.com.br',
  'terra.com.br',
  'ig.com.br',
] as const

export function isEmailCorporativo(email: string): boolean {
  const domain = email.trim().toLowerCase().split('@')[1]
  return Boolean(domain) && !(DOMINIOS_PESSOAIS as readonly string[]).includes(domain)
}
