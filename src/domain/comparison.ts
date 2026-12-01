import { calculateClt } from './cltCalculator'
import { calculatePj } from './pjCalculator'
import { roundCurrency } from './taxTables'
import type { CltInput, ComparisonSummary, ComparisonWinner, PjInput } from './types'

const TIE_THRESHOLD_PERCENT = 0.03

/**
 * Encontra por busca binária o faturamento PJ mensal necessário para empatar com o pacote CLT.
 */
export function findBreakEvenPjRevenue(cltPackage: number, pjInput: PjInput): number {
  if (cltPackage <= 0) {
    return 0
  }

  let low = 0
  let high = Math.max(cltPackage * 3, 20000)

  // Garante limite superior suficiente
  while (calculatePj({ ...pjInput, monthlyRevenue: high }).netMonthlyAvailable < cltPackage) {
    high *= 2
    if (high > 1_000_000) break
  }

  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2
    const pjNet = calculatePj({ ...pjInput, monthlyRevenue: mid }).netMonthlyAvailable
    if (pjNet < cltPackage) {
      low = mid
    } else {
      high = mid
    }
  }

  return roundCurrency(high)
}

export function compareCltVsPj(cltInput: CltInput, pjInput: PjInput): ComparisonSummary {
  const clt = calculateClt(cltInput)
  const pj = calculatePj(pjInput)

  const monthlyDifference = roundCurrency(pj.netMonthlyAvailable - clt.effectiveMonthlyPackage)
  const annualDifference = roundCurrency(monthlyDifference * 12)

  const base = Math.max(clt.effectiveMonthlyPackage, 1)
  const percentageDifference = monthlyDifference / base

  let winner: ComparisonWinner = 'tie'
  if (Math.abs(percentageDifference) >= TIE_THRESHOLD_PERCENT) {
    winner = monthlyDifference > 0 ? 'pj' : 'clt'
  }

  const breakEvenPjRevenue = findBreakEvenPjRevenue(clt.effectiveMonthlyPackage, pjInput)

  return {
    clt,
    pj,
    monthlyDifference,
    annualDifference,
    percentageDifference,
    winner,
    breakEvenPjRevenue,
  }
}
