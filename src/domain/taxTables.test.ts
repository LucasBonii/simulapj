import { describe, expect, it } from 'vitest'
import {
  MEI_MONTHLY_DAS,
  calculateIrrf,
  calculateProgressiveInss,
  formatBRL,
  formatPercent,
  getPjEffectiveTaxRate,
  roundCurrency,
} from './taxTables'

describe('taxTables — INSS progressivo', () => {
  it('retorna 0 para salário zero ou negativo', () => {
    expect(calculateProgressiveInss(0)).toBe(0)
    expect(calculateProgressiveInss(-500)).toBe(0)
  })

  it('calcula 7,5% na primeira faixa (salário mínimo)', () => {
    expect(calculateProgressiveInss(1518)).toBe(113.85)
  })

  it('calcula progressivamente em múltiplas faixas (R$ 5.000)', () => {
    // 1518 * 0.075 = 113.85
    // (2793.88 - 1518) * 0.09 = 114.8292
    // (4190.83 - 2793.88) * 0.12 = 167.634
    // (5000 - 4190.83) * 0.14 = 113.2838
    // Total = 509.597 -> 509.60
    expect(calculateProgressiveInss(5000)).toBe(509.6)
  })

  it('respeita o teto do INSS para salários acima de R$ 8.157,41', () => {
    const atCeiling = calculateProgressiveInss(8157.41)
    const aboveCeiling = calculateProgressiveInss(25000)
    expect(atCeiling).toBe(aboveCeiling)
    expect(atCeiling).toBeCloseTo(951.63, 1)
  })
})

describe('taxTables — IRRF com seleção automática', () => {
  it('isenta salários na primeira faixa', () => {
    const result = calculateIrrf(2200, 175, 0)
    expect(result.tax).toBe(0)
  })

  it('escolhe desconto simplificado quando vantajoso para salário intermediário sem dependentes', () => {
    const inss = calculateProgressiveInss(3500)
    const result = calculateIrrf(3500, inss, 0)
    expect(result.method).toBe('simplified')
    expect(result.tax).toBeGreaterThan(0)
  })

  it('escolhe dedução legal quando INSS + dependentes superam o desconto simplificado', () => {
    const inss = calculateProgressiveInss(10000)
    const result = calculateIrrf(10000, inss, 2)
    expect(result.method).toBe('legal')
    expect(result.tax).toBeGreaterThan(1000)
  })
})

describe('taxTables — Alíquotas PJ e formatadores', () => {
  it('calcula faixas do Simples Nacional Anexo III', () => {
    expect(getPjEffectiveTaxRate('simples-anexo-iii', 120000)).toBe(0.06)
    expect(getPjEffectiveTaxRate('simples-anexo-iii', 240000)).toBeCloseTo(0.073, 3)
    expect(getPjEffectiveTaxRate('simples-anexo-iii', 500000)).toBeCloseTo(0.0997, 3)
    expect(getPjEffectiveTaxRate('simples-anexo-iii', 900000)).toBeCloseTo(0.1204, 3)
  })

  it('calcula faixas do Simples Nacional Anexo V', () => {
    expect(getPjEffectiveTaxRate('simples-anexo-v', 150000)).toBe(0.155)
    expect(getPjEffectiveTaxRate('simples-anexo-v', 300000)).toBeCloseTo(0.165, 3)
    expect(getPjEffectiveTaxRate('simples-anexo-v', 600000)).toBeCloseTo(0.1785, 3)
    expect(getPjEffectiveTaxRate('simples-anexo-v', 900000)).toBeCloseTo(0.186, 3)
  })

  it('retorna alíquota correta para Lucro Presumido e MEI', () => {
    expect(getPjEffectiveTaxRate('lucro-presumido', 200000)).toBe(0.1433)
    expect(getPjEffectiveTaxRate('mei', 60000)).toBeCloseTo((MEI_MONTHLY_DAS * 12) / 60000, 5)
    expect(getPjEffectiveTaxRate('mei', 0)).toBe(0)
  })

  it('formata valores em reais e percentuais corretamente', () => {
    expect(formatBRL(1234.5)).toMatch(/1\.234,50/)
    expect(formatPercent(0.155)).toMatch(/15,5%/)
    expect(roundCurrency(10.005)).toBe(10.01)
  })
})
