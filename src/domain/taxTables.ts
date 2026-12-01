import type { PjTaxRegime } from './types'

export interface TaxBracket {
  limit: number
  rate: number
}

export interface IrrfBracket {
  limit: number
  rate: number
  deduction: number
}

/**
 * Tabela progressiva mensal do INSS (referência 2025/2026 - Brasil).
 */
export const INSS_BRACKETS: readonly TaxBracket[] = [
  { limit: 1518.0, rate: 0.075 },
  { limit: 2793.88, rate: 0.09 },
  { limit: 4190.83, rate: 0.12 },
  { limit: 8157.41, rate: 0.14 },
]

export const INSS_CEILING_SALARY = 8157.41
export const PRO_LABORE_INSS_RATE = 0.11

/**
 * Tabela progressiva mensal do IRRF (referência 2025/2026 - Brasil).
 */
export const IRRF_BRACKETS: readonly IrrfBracket[] = [
  { limit: 2259.2, rate: 0, deduction: 0 },
  { limit: 2826.65, rate: 0.075, deduction: 169.44 },
  { limit: 3751.05, rate: 0.15, deduction: 381.44 },
  { limit: 4664.68, rate: 0.225, deduction: 662.77 },
  { limit: Number.POSITIVE_INFINITY, rate: 0.275, deduction: 896.0 },
]

export const IRRF_DEPENDENT_DEDUCTION = 189.59
export const IRRF_SIMPLIFIED_DISCOUNT = 564.8
export const FGTS_RATE = 0.08
export const MEI_ANNUAL_LIMIT = 81000
export const MEI_MONTHLY_DAS = 75.9

export const PJ_REGIME_LABELS: Record<PjTaxRegime, { label: string; description: string }> = {
  'simples-anexo-iii': {
    label: 'Simples Nacional — Anexo III (Fator R)',
    description: 'Alíquota inicial de 6% (pró-labore ≥ 28% do faturamento)',
  },
  'simples-anexo-v': {
    label: 'Simples Nacional — Anexo V',
    description: 'Alíquota inicial de 15,5% para serviços intelectuais sem Fator R',
  },
  'lucro-presumido': {
    label: 'Lucro Presumido (Serviços)',
    description: 'Carga média estimada de 14,33% (PIS, COFINS, IRPJ, CSLL e ISS)',
  },
  mei: {
    label: 'MEI (Microempreendedor Individual)',
    description: 'Guia DAS fixa mensal (teto de R$ 81.000/ano)',
  },
}

/**
 * Calcula o INSS progressivo por faixas.
 */
export function calculateProgressiveInss(grossSalary: number): number {
  const sanitized = Math.max(0, grossSalary)
  let previousLimit = 0
  let total = 0

  for (const bracket of INSS_BRACKETS) {
    if (sanitized <= previousLimit) {
      break
    }
    const taxableSlice = Math.min(sanitized, bracket.limit) - previousLimit
    total += taxableSlice * bracket.rate
    previousLimit = bracket.limit
  }

  return roundCurrency(total)
}

/**
 * Calcula o IRRF escolhendo automaticamente entre deduções legais e desconto simplificado.
 */
export function calculateIrrf(
  grossSalary: number,
  inss: number,
  dependents: number,
): { tax: number; method: 'legal' | 'simplified' } {
  const sanitizedGross = Math.max(0, grossSalary)
  const sanitizedDependents = Math.max(0, Math.floor(dependents))

  const legalBase = Math.max(
    0,
    sanitizedGross - inss - sanitizedDependents * IRRF_DEPENDENT_DEDUCTION,
  )
  const simplifiedBase = Math.max(0, sanitizedGross - IRRF_SIMPLIFIED_DISCOUNT)

  const legalTax = computeIrrfFromBase(legalBase)
  const simplifiedTax = computeIrrfFromBase(simplifiedBase)

  if (simplifiedTax < legalTax) {
    return { tax: simplifiedTax, method: 'simplified' }
  }

  return { tax: legalTax, method: 'legal' }
}

function computeIrrfFromBase(taxableBase: number): number {
  const bracket = IRRF_BRACKETS.find((item) => taxableBase <= item.limit)
  if (!bracket) {
    return 0
  }
  return roundCurrency(Math.max(0, taxableBase * bracket.rate - bracket.deduction))
}

/**
 * Retorna a alíquota efetiva aproximada para o regime tributário PJ escolhido.
 */
export function getPjEffectiveTaxRate(regime: PjTaxRegime, annualRevenue: number): number {
  const sanitizedAnnual = Math.max(0, annualRevenue)

  switch (regime) {
    case 'simples-anexo-iii': {
      if (sanitizedAnnual <= 180000) return 0.06
      if (sanitizedAnnual <= 360000) return (sanitizedAnnual * 0.112 - 9360) / sanitizedAnnual
      if (sanitizedAnnual <= 720000) return (sanitizedAnnual * 0.135 - 17640) / sanitizedAnnual
      return (sanitizedAnnual * 0.16 - 35640) / sanitizedAnnual
    }
    case 'simples-anexo-v': {
      if (sanitizedAnnual <= 180000) return 0.155
      if (sanitizedAnnual <= 360000) return (sanitizedAnnual * 0.18 - 4500) / sanitizedAnnual
      if (sanitizedAnnual <= 720000) return (sanitizedAnnual * 0.195 - 9900) / sanitizedAnnual
      return (sanitizedAnnual * 0.205 - 17100) / sanitizedAnnual
    }
    case 'lucro-presumido':
      return 0.1433
    case 'mei':
      return sanitizedAnnual > 0 ? (MEI_MONTHLY_DAS * 12) / sanitizedAnnual : 0
  }
}

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

export function formatPercent(ratio: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(ratio)
}
