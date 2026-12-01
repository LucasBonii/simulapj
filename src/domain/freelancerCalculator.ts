import { roundCurrency } from './taxTables'
import type { FreelancerInput, FreelancerResult } from './types'

export function calculateFreelancerRate(input: FreelancerInput): FreelancerResult {
  const desiredMonthlyNet = Math.max(0, input.desiredMonthlyNet)
  const monthlyFixedCosts = Math.max(0, input.monthlyFixedCosts)
  const taxPercentage = Math.min(Math.max(0, input.taxPercentage), 50)
  const vacationWeeksPerYear = Math.min(Math.max(0, input.vacationWeeksPerYear), 12)
  const billableHoursPerDay = Math.min(Math.max(1, input.billableHoursPerDay), 16)
  const workDaysPerMonth = Math.min(Math.max(1, input.workDaysPerMonth), 31)
  const projectEstimatedHours = Math.max(0, input.projectEstimatedHours)

  const billableHoursPerMonth = roundCurrency(billableHoursPerDay * workDaysPerMonth)

  // Fator de compensação para semanas não trabalhadas (férias/descanso remunerado)
  const workingWeeks = Math.max(1, 52 - vacationWeeksPerYear)
  const vacationFactor = 52 / workingWeeks
  const vacationReserveMonthly = roundCurrency(desiredMonthlyNet * (vacationFactor - 1))

  const baseBeforeTax = desiredMonthlyNet + vacationReserveMonthly + monthlyFixedCosts
  const taxRatio = taxPercentage / 100
  const requiredMonthlyRevenue = roundCurrency(baseBeforeTax / (1 - taxRatio))
  const estimatedMonthlyTax = roundCurrency(requiredMonthlyRevenue * taxRatio)

  const minimumHourlyRate = roundCurrency(requiredMonthlyRevenue / billableHoursPerMonth)
  const dailyRate = roundCurrency(minimumHourlyRate * billableHoursPerDay)
  const projectEstimate = roundCurrency(minimumHourlyRate * projectEstimatedHours)

  return {
    billableHoursPerMonth,
    requiredMonthlyRevenue,
    minimumHourlyRate,
    dailyRate,
    projectEstimate,
    estimatedMonthlyTax,
    vacationReserveMonthly,
  }
}
