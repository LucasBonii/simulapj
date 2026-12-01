export type PjTaxRegime =
  | 'simples-anexo-iii'
  | 'simples-anexo-v'
  | 'lucro-presumido'
  | 'mei'

export interface CltInput {
  grossSalary: number
  dependents: number
  mealVoucher: number
  healthInsurance: number
  otherBenefits: number
  includeFgtsInComparison: boolean
}

export interface CltResult {
  grossSalary: number
  inss: number
  irrf: number
  irrfMethod: 'legal' | 'simplified'
  netMonthlySalary: number
  thirteenthMonthlyEquivalent: number
  vacationThirdMonthlyEquivalent: number
  fgtsMonthly: number
  totalBenefitsMonthly: number
  effectiveMonthlyPackage: number
  effectiveAnnualPackage: number
  effectiveTaxRate: number
}

export interface PjInput {
  monthlyRevenue: number
  taxRegime: PjTaxRegime
  accountingFee: number
  healthInsurance: number
  otherFixedCosts: number
  proLabore: number
  reserveForVacationAndThirteenth: boolean
}

export interface PjResult {
  monthlyRevenue: number
  taxRegime: PjTaxRegime
  taxRateApplied: number
  monthlyTaxes: number
  inssProLabore: number
  fixedCostsTotal: number
  vacationReserve: number
  netMonthlyAvailable: number
  effectiveAnnualPackage: number
  exceedsMeiLimit: boolean
}

export type ComparisonWinner = 'pj' | 'clt' | 'tie'

export interface ComparisonSummary {
  clt: CltResult
  pj: PjResult
  monthlyDifference: number
  annualDifference: number
  percentageDifference: number
  winner: ComparisonWinner
  breakEvenPjRevenue: number
}

export interface FreelancerInput {
  desiredMonthlyNet: number
  monthlyFixedCosts: number
  taxPercentage: number
  vacationWeeksPerYear: number
  billableHoursPerDay: number
  workDaysPerMonth: number
  projectEstimatedHours: number
}

export interface FreelancerResult {
  billableHoursPerMonth: number
  requiredMonthlyRevenue: number
  minimumHourlyRate: number
  dailyRate: number
  projectEstimate: number
  estimatedMonthlyTax: number
  vacationReserveMonthly: number
}

export interface SavedScenario {
  id: string
  name: string
  createdAt: string
  cltInput: CltInput
  pjInput: PjInput
  winner: ComparisonWinner
  monthlyDifference: number
}
