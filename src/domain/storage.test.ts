import { describe, expect, it } from 'vitest'
import { compareCltVsPj } from './comparison'
import {
  buildComparisonShareText,
  deleteScenario,
  loadSavedScenarios,
  saveScenario,
} from './storage'
import type { SavedScenario } from './types'

function createScenario(id: string, name: string): SavedScenario {
  return {
    id,
    name,
    createdAt: '01/12/2026',
    cltInput: {
      grossSalary: 8000,
      dependents: 0,
      mealVoucher: 1000,
      healthInsurance: 500,
      otherBenefits: 0,
      includeFgtsInComparison: true,
    },
    pjInput: {
      monthlyRevenue: 13000,
      taxRegime: 'simples-anexo-iii',
      accountingFee: 200,
      healthInsurance: 500,
      otherFixedCosts: 100,
      proLabore: 3640,
      reserveForVacationAndThirteenth: true,
    },
    winner: 'pj',
    monthlyDifference: 1200,
  }
}

describe('storage — persistência de cenários e resumo', () => {
  it('salva, carrega e remove cenários no localStorage', () => {
    expect(loadSavedScenarios()).toEqual([])

    saveScenario(createScenario('1', 'Proposta Alpha'))
    saveScenario(createScenario('2', 'Proposta Beta'))

    const loaded = loadSavedScenarios()
    expect(loaded).toHaveLength(2)
    expect(loaded[0].name).toBe('Proposta Beta')

    const afterDelete = deleteScenario('2')
    expect(afterDelete).toHaveLength(1)
    expect(afterDelete[0].id).toBe('1')
  })

  it('retorna lista vazia quando JSON salvo está corrompido ou inválido', () => {
    window.localStorage.setItem('simulapj:scenarios:v1', '{json-quebrado')
    expect(loadSavedScenarios()).toEqual([])

    window.localStorage.setItem('simulapj:scenarios:v1', JSON.stringify({ notAnArray: true }))
    expect(loadSavedScenarios()).toEqual([])
  })

  it('gera texto de resumo contendo valores e veredito', () => {
    const scenario = createScenario('1', 'Demo')
    const summary = compareCltVsPj(scenario.cltInput, scenario.pjInput)
    const text = buildComparisonShareText(summary)

    expect(text).toContain('Resumo SimulaPJ')
    expect(text).toContain('Ponto de equilíbrio PJ')
  })
})
