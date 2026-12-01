import { formatBRL } from './taxTables'
import type { ComparisonSummary, SavedScenario } from './types'

const STORAGE_KEY = 'simulapj:scenarios:v1'
const MAX_SCENARIOS = 8

export function loadSavedScenarios(storage: Storage = window.localStorage): SavedScenario[] {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isValidScenario)
  } catch {
    return []
  }
}

export function saveScenario(
  scenario: SavedScenario,
  storage: Storage = window.localStorage,
): SavedScenario[] {
  const existing = loadSavedScenarios(storage).filter((item) => item.id !== scenario.id)
  const updated = [scenario, ...existing].slice(0, MAX_SCENARIOS)
  storage.setItem(STORAGE_KEY, JSON.stringify(updated))
  return updated
}

export function deleteScenario(
  id: string,
  storage: Storage = window.localStorage,
): SavedScenario[] {
  const updated = loadSavedScenarios(storage).filter((item) => item.id !== id)
  storage.setItem(STORAGE_KEY, JSON.stringify(updated))
  return updated
}

export function buildComparisonShareText(summary: ComparisonSummary): string {
  const verdict =
    summary.winner === 'pj'
      ? `PJ rende ${formatBRL(summary.monthlyDifference)}/mês a mais`
      : summary.winner === 'clt'
        ? `CLT rende ${formatBRL(Math.abs(summary.monthlyDifference))}/mês a mais`
        : 'Empate técnico entre CLT e PJ'

  return [
    'Resumo SimulaPJ — Comparativo CLT vs PJ',
    `• Pacote CLT efetivo/mês: ${formatBRL(summary.clt.effectiveMonthlyPackage)} (Salário líquido: ${formatBRL(summary.clt.netMonthlySalary)})`,
    `• Líquido PJ disponível/mês: ${formatBRL(summary.pj.netMonthlyAvailable)} (Faturamento: ${formatBRL(summary.pj.monthlyRevenue)})`,
    `• Veredito: ${verdict}`,
    `• Ponto de equilíbrio PJ: ${formatBRL(summary.breakEvenPjRevenue)}/mês`,
  ].join('\n')
}

function isValidScenario(item: unknown): item is SavedScenario {
  if (!item || typeof item !== 'object') return false
  const candidate = item as Record<string, unknown>
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.createdAt === 'string' &&
    typeof candidate.monthlyDifference === 'number' &&
    typeof candidate.cltInput === 'object' &&
    typeof candidate.pjInput === 'object'
  )
}
