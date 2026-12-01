import {
  INSS_CEILING_SALARY,
  MEI_ANNUAL_LIMIT,
  MEI_MONTHLY_DAS,
  PRO_LABORE_INSS_RATE,
  getPjEffectiveTaxRate,
  roundCurrency,
} from './taxTables'
import type { PjInput, PjResult } from './types'

export function calculatePj(input: PjInput): PjResult {
  const monthlyRevenue = Math.max(0, input.monthlyRevenue)
  const accountingFee = Math.max(0, input.accountingFee)
  const healthInsurance = Math.max(0, input.healthInsurance)
  const otherFixedCosts = Math.max(0, input.otherFixedCosts)
  const proLabore = Math.max(0, input.proLabore)

  const annualRevenue = monthlyRevenue * 12
  const exceedsMeiLimit = input.taxRegime === 'mei' && annualRevenue > MEI_ANNUAL_LIMIT

  const taxRateApplied = getPjEffectiveTaxRate(input.taxRegime, annualRevenue)
  const monthlyTaxes =
    input.taxRegime === 'mei'
      ? monthlyRevenue > 0
        ? MEI_MONTHLY_DAS
        : 0
      : roundCurrency(monthlyRevenue * taxRateApplied)

  const inssProLabore =
    input.taxRegime === 'mei'
      ? 0
      : roundCurrency(Math.min(proLabore, INSS_CEILING_SALARY) * PRO_LABORE_INSS_RATE)

  const fixedCostsTotal = roundCurrency(accountingFee + healthInsurance + otherFixedCosts)

  // Reserva opcional de 1/12 + 1/36 (~11,11% do faturamento) para férias e 13º próprio
  const vacationReserve = input.reserveForVacationAndThirteenth
    ? roundCurrency(monthlyRevenue * (1 / 12 + 1 / 36))
    : 0

  const netMonthlyAvailable = roundCurrency(
    monthlyRevenue - monthlyTaxes - inssProLabore - fixedCostsTotal - vacationReserve,
  )

  return {
    monthlyRevenue,
    taxRegime: input.taxRegime,
    taxRateApplied,
    monthlyTaxes,
    inssProLabore,
    fixedCostsTotal,
    vacationReserve,
    netMonthlyAvailable,
    effectiveAnnualPackage: roundCurrency(netMonthlyAvailable * 12),
    exceedsMeiLimit,
  }
}
