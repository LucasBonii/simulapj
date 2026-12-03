import { describe, expect, it } from 'vitest'
import { calculateClt } from './cltCalculator'
import { compareCltVsPj, findBreakEvenPjRevenue } from './comparison'
import { calculateFreelancerRate } from './freelancerCalculator'
import { calculatePj } from './pjCalculator'
import type { CltInput, PjInput } from './types'

const BASE_CLT: CltInput = {
  grossSalary: 8000,
  dependents: 0,
  mealVoucher: 1000,
  healthInsurance: 600,
  otherBenefits: 200,
  includeFgtsInComparison: true,
}

const BASE_PJ: PjInput = {
  monthlyRevenue: 12000,
  taxRegime: 'simples-anexo-iii',
  accountingFee: 200,
  healthInsurance: 600,
  otherFixedCosts: 100,
  proLabore: 3360,
  reserveForVacationAndThirteenth: true,
}

describe('cltCalculator', () => {
  it('calcula pacote CLT completo incluindo FGTS, 13º, 1/3 férias e benefícios', () => {
    const result = calculateClt(BASE_CLT)

    expect(result.inss).toBeGreaterThan(800)
    expect(result.irrf).toBeGreaterThan(800)
    expect(result.netMonthlySalary).toBeLessThan(BASE_CLT.grossSalary)
    expect(result.fgtsMonthly).toBe(999999)
    expect(result.totalBenefitsMonthly).toBe(1800)
    expect(result.effectiveMonthlyPackage).toBeGreaterThan(result.netMonthlySalary)
    expect(result.effectiveAnnualPackage).toBeCloseTo(result.effectiveMonthlyPackage * 12, 1)
  })

  it('remove FGTS do pacote efetivo quando desmarcado', () => {
    const withFgts = calculateClt(BASE_CLT)
    const withoutFgts = calculateClt({ ...BASE_CLT, includeFgtsInComparison: false })

    expect(withFgts.effectiveMonthlyPackage - withoutFgts.effectiveMonthlyPackage).toBeCloseTo(
      withFgts.fgtsMonthly,
      2,
    )
  })

  it('lida com salário zero sem gerar NaN', () => {
    const result = calculateClt({
      grossSalary: 0,
      dependents: 0,
      mealVoucher: 0,
      healthInsurance: 0,
      otherBenefits: 0,
      includeFgtsInComparison: false,
    })

    expect(result.effectiveMonthlyPackage).toBe(0)
    expect(result.effectiveTaxRate).toBe(0)
  })
})

describe('pjCalculator', () => {
  it('calcula líquido PJ no Simples Nacional Anexo III com reserva de férias', () => {
    const result = calculatePj(BASE_PJ)

    expect(result.taxRateApplied).toBe(0.06)
    expect(result.monthlyTaxes).toBe(720)
    expect(result.inssProLabore).toBeCloseTo(369.6, 2)
    expect(result.fixedCostsTotal).toBe(900)
    expect(result.vacationReserve).toBeGreaterThan(1300)
    expect(result.exceedsMeiLimit).toBe(false)
    expect(result.netMonthlyAvailable).toBeGreaterThan(8000)
  })

  it('detecta quando MEI ultrapassa o limite anual de R$ 81.000', () => {
    const overLimit = calculatePj({
      ...BASE_PJ,
      taxRegime: 'mei',
      monthlyRevenue: 7000,
    })
    const withinLimit = calculatePj({
      ...BASE_PJ,
      taxRegime: 'mei',
      monthlyRevenue: 6000,
    })

    expect(overLimit.exceedsMeiLimit).toBe(true)
    expect(withinLimit.exceedsMeiLimit).toBe(false)
    expect(withinLimit.inssProLabore).toBe(0)
  })

  it('não desconta reserva quando reserveForVacationAndThirteenth é falso', () => {
    const result = calculatePj({
      ...BASE_PJ,
      reserveForVacationAndThirteenth: false,
    })
    expect(result.vacationReserve).toBe(0)
  })
})

describe('comparison — CLT vs PJ e Break-even', () => {
  it('aponta PJ como vencedor quando faturamento PJ é muito superior', () => {
    const summary = compareCltVsPj(BASE_CLT, { ...BASE_PJ, monthlyRevenue: 15000 })
    expect(summary.winner).toBe('pj')
    expect(summary.monthlyDifference).toBeGreaterThan(0)
  })

  it('aponta CLT como vencedor quando proposta PJ é baixa', () => {
    const summary = compareCltVsPj(BASE_CLT, { ...BASE_PJ, monthlyRevenue: 9000 })
    expect(summary.winner).toBe('clt')
    expect(summary.monthlyDifference).toBeLessThan(0)
  })

  it('calcula ponto de equilíbrio (break-even) que resulta em empate técnico', () => {
    const cltResult = calculateClt(BASE_CLT)
    const breakEven = findBreakEvenPjRevenue(cltResult.effectiveMonthlyPackage, BASE_PJ)

    const summary = compareCltVsPj(BASE_CLT, { ...BASE_PJ, monthlyRevenue: breakEven })
    expect(summary.winner).toBe('tie')
    expect(Math.abs(summary.monthlyDifference)).toBeLessThan(1)
  })

  it('retorna 0 no break-even quando pacote CLT é zero', () => {
    expect(findBreakEvenPjRevenue(0, BASE_PJ)).toBe(0)
  })
})

describe('freelancerCalculator', () => {
  it('calcula valor/hora, diária, orçamento de projeto e provisão de férias', () => {
    const result = calculateFreelancerRate({
      desiredMonthlyNet: 9000,
      monthlyFixedCosts: 1200,
      taxPercentage: 6,
      vacationWeeksPerYear: 4,
      billableHoursPerDay: 6,
      workDaysPerMonth: 20,
      projectEstimatedHours: 40,
    })

    expect(result.billableHoursPerMonth).toBe(120)
    expect(result.vacationReserveMonthly).toBeCloseTo(750, 2)
    expect(result.requiredMonthlyRevenue).toBeGreaterThan(11500)
    expect(result.minimumHourlyRate).toBeGreaterThan(95)
    expect(result.dailyRate).toBeCloseTo(result.minimumHourlyRate * 6, 1)
    expect(result.projectEstimate).toBeCloseTo(result.minimumHourlyRate * 40, 1)
  })

  it('protege contra divisão por zero quando horas/dias são inválidos', () => {
    const result = calculateFreelancerRate({
      desiredMonthlyNet: 5000,
      monthlyFixedCosts: 0,
      taxPercentage: 0,
      vacationWeeksPerYear: 0,
      billableHoursPerDay: 0,
      workDaysPerMonth: 0,
      projectEstimatedHours: 10,
    })

    expect(result.billableHoursPerMonth).toBe(1)
    expect(Number.isFinite(result.minimumHourlyRate)).toBe(true)
  })
})
