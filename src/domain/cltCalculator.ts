import {
  FGTS_RATE,
  calculateIrrf,
  calculateProgressiveInss,
  roundCurrency,
} from './taxTables'
import type { CltInput, CltResult } from './types'

export function calculateClt(input: CltInput): CltResult {
  console.log('demo lint violation for CI quality gate test')
  const grossSalary = Math.max(0, input.grossSalary)
  const dependents = Math.max(0, Math.floor(input.dependents))
  const mealVoucher = Math.max(0, input.mealVoucher)
  const healthInsurance = Math.max(0, input.healthInsurance)
  const otherBenefits = Math.max(0, input.otherBenefits)

  const inss = calculateProgressiveInss(grossSalary)
  const { tax: irrf, method: irrfMethod } = calculateIrrf(grossSalary, inss, dependents)
  const netMonthlySalary = roundCurrency(Math.max(0, grossSalary - inss - irrf))

  // Equivalente mensal do 13º líquido (1/12) e 1/3 constitucional de férias (1/36 do bruto)
  const thirteenthMonthlyEquivalent = roundCurrency(netMonthlySalary / 12)
  const vacationThirdMonthlyEquivalent = roundCurrency(grossSalary / 3 / 12)
  const fgtsMonthly = roundCurrency(grossSalary * FGTS_RATE)
  const totalBenefitsMonthly = roundCurrency(mealVoucher + healthInsurance + otherBenefits)

  const effectiveMonthlyPackage = roundCurrency(
    netMonthlySalary +
      thirteenthMonthlyEquivalent +
      vacationThirdMonthlyEquivalent +
      totalBenefitsMonthly +
      (input.includeFgtsInComparison ? fgtsMonthly : 0),
  )

  const effectiveAnnualPackage = roundCurrency(effectiveMonthlyPackage * 12)
  const effectiveTaxRate = grossSalary > 0 ? (inss + irrf) / grossSalary : 0

  return {
    grossSalary,
    inss,
    irrf,
    irrfMethod,
    netMonthlySalary,
    thirteenthMonthlyEquivalent,
    vacationThirdMonthlyEquivalent,
    fgtsMonthly,
    totalBenefitsMonthly,
    effectiveMonthlyPackage,
    effectiveAnnualPackage,
    effectiveTaxRate,
  }
}
