import { useMemo, useState } from 'react'
import { compareCltVsPj } from '../domain/comparison'
import {
  buildComparisonShareText,
  deleteScenario,
  loadSavedScenarios,
  saveScenario,
} from '../domain/storage'
import { PJ_REGIME_LABELS, formatBRL, formatPercent } from '../domain/taxTables'
import type { CltInput, PjInput, PjTaxRegime, SavedScenario } from '../domain/types'
import { NumberField } from './NumberField'
import { SponsoredSlot } from './SponsoredSlot'

interface Preset {
  id: string
  label: string
  clt: CltInput
  pj: PjInput
}

const PRESETS: readonly Preset[] = [
  {
    id: 'pleno',
    label: 'Dev Pleno (R$ 8k vs R$ 12k)',
    clt: {
      grossSalary: 8000,
      dependents: 0,
      mealVoucher: 1100,
      healthInsurance: 650,
      otherBenefits: 250,
      includeFgtsInComparison: true,
    },
    pj: {
      monthlyRevenue: 12000,
      taxRegime: 'simples-anexo-iii',
      accountingFee: 220,
      healthInsurance: 750,
      otherFixedCosts: 150,
      proLabore: 3360,
      reserveForVacationAndThirteenth: true,
    },
  },
  {
    id: 'senior',
    label: 'Sênior (R$ 14k vs R$ 20k)',
    clt: {
      grossSalary: 14000,
      dependents: 1,
      mealVoucher: 1400,
      healthInsurance: 1100,
      otherBenefits: 400,
      includeFgtsInComparison: true,
    },
    pj: {
      monthlyRevenue: 20000,
      taxRegime: 'simples-anexo-iii',
      accountingFee: 320,
      healthInsurance: 1200,
      otherFixedCosts: 250,
      proLabore: 5600,
      reserveForVacationAndThirteenth: true,
    },
  },
  {
    id: 'junior',
    label: 'Júnior (R$ 4,5k vs R$ 6,2k MEI)',
    clt: {
      grossSalary: 4500,
      dependents: 0,
      mealVoucher: 800,
      healthInsurance: 450,
      otherBenefits: 100,
      includeFgtsInComparison: true,
    },
    pj: {
      monthlyRevenue: 6200,
      taxRegime: 'mei',
      accountingFee: 0,
      healthInsurance: 450,
      otherFixedCosts: 80,
      proLabore: 0,
      reserveForVacationAndThirteenth: true,
    },
  },
]

export function CltVsPjView() {
  const [cltInput, setCltInput] = useState<CltInput>(PRESETS[0].clt)
  const [pjInput, setPjInput] = useState<PjInput>(PRESETS[0].pj)
  const [scenarioName, setScenarioName] = useState('')
  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>(() => loadSavedScenarios())
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null)

  const summary = useMemo(() => compareCltVsPj(cltInput, pjInput), [cltInput, pjInput])

  const maxBarValue = Math.max(
    summary.clt.effectiveMonthlyPackage,
    summary.pj.netMonthlyAvailable,
    1,
  )
  const cltBarWidth = Math.max(4, (summary.clt.effectiveMonthlyPackage / maxBarValue) * 100)
  const pjBarWidth = Math.max(4, (Math.max(0, summary.pj.netMonthlyAvailable) / maxBarValue) * 100)

  function applyPreset(preset: Preset) {
    setCltInput(preset.clt)
    setPjInput(preset.pj)
  }

  function handleSaveScenario() {
    const trimmed = scenarioName.trim()
    const name =
      trimmed ||
      `CLT ${formatBRL(cltInput.grossSalary)} vs PJ ${formatBRL(pjInput.monthlyRevenue)}`

    const newScenario: SavedScenario = {
      id: `${Date.now()}`,
      name,
      createdAt: new Date().toLocaleDateString('pt-BR'),
      cltInput,
      pjInput,
      winner: summary.winner,
      monthlyDifference: summary.monthlyDifference,
    }

    setSavedScenarios(saveScenario(newScenario))
    setScenarioName('')
  }

  function handleDeleteScenario(id: string) {
    setSavedScenarios(deleteScenario(id))
  }

  function handleLoadScenario(scenario: SavedScenario) {
    setCltInput(scenario.cltInput)
    setPjInput(scenario.pjInput)
  }

  async function handleCopySummary() {
    const text = buildComparisonShareText(summary)
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      }
      setCopyFeedback('Resumo copiado para a área de transferência!')
    } catch {
      setCopyFeedback('Resumo pronto para compartilhamento.')
    }
    window.setTimeout(() => setCopyFeedback(null), 3000)
  }

  return (
    <div className="view-stack">
      <section className="preset-bar" aria-label="Cenários rápidos de exemplo">
        <span className="preset-bar__label">Cenários rápidos:</span>
        <div className="preset-bar__actions">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="chip-button"
              onClick={() => applyPreset(preset)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </section>

      <div className="comparison-grid">
        {/* Coluna de Inputs */}
        <div className="forms-column">
          <section className="card" aria-labelledby="clt-heading">
            <div className="card__header">
              <div>
                <span className="pill pill--clt">Regime CLT</span>
                <h2 id="clt-heading" className="card__title">
                  Proposta com Carteira Assinada
                </h2>
              </div>
            </div>

            <div className="fields-grid">
              <NumberField
                id="clt-gross"
                label="Salário bruto mensal"
                prefix="R$"
                value={cltInput.grossSalary}
                step={250}
                onChange={(grossSalary) => setCltInput((prev) => ({ ...prev, grossSalary }))}
              />
              <NumberField
                id="clt-dependents"
                label="Dependentes (IRRF)"
                value={cltInput.dependents}
                min={0}
                max={15}
                onChange={(dependents) => setCltInput((prev) => ({ ...prev, dependents }))}
              />
              <NumberField
                id="clt-meal"
                label="VR / VA mensal"
                prefix="R$"
                value={cltInput.mealVoucher}
                step={50}
                onChange={(mealVoucher) => setCltInput((prev) => ({ ...prev, mealVoucher }))}
              />
              <NumberField
                id="clt-health"
                label="Plano de saúde (valor estimado)"
                prefix="R$"
                value={cltInput.healthInsurance}
                step={50}
                onChange={(healthInsurance) =>
                  setCltInput((prev) => ({ ...prev, healthInsurance }))
                }
              />
              <NumberField
                id="clt-other"
                label="Outros benefícios (gym, auxílios)"
                prefix="R$"
                value={cltInput.otherBenefits}
                step={50}
                onChange={(otherBenefits) => setCltInput((prev) => ({ ...prev, otherBenefits }))}
              />
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={cltInput.includeFgtsInComparison}
                onChange={(event) =>
                  setCltInput((prev) => ({
                    ...prev,
                    includeFgtsInComparison: event.target.checked,
                  }))
                }
              />
              <span>Incluir depósito mensal do FGTS (8%) no pacote CLT</span>
            </label>
          </section>

          <section className="card" aria-labelledby="pj-heading">
            <div className="card__header">
              <div>
                <span className="pill pill--pj">Regime PJ</span>
                <h2 id="pj-heading" className="card__title">
                  Proposta Pessoa Jurídica
                </h2>
              </div>
            </div>

            <div className="fields-grid">
              <NumberField
                id="pj-revenue"
                label="Faturamento mensal bruto"
                prefix="R$"
                value={pjInput.monthlyRevenue}
                step={250}
                onChange={(monthlyRevenue) => setPjInput((prev) => ({ ...prev, monthlyRevenue }))}
              />

              <div className="field">
                <label className="field__label" htmlFor="pj-regime">
                  Regime tributário
                </label>
                <select
                  id="pj-regime"
                  className="field__select"
                  value={pjInput.taxRegime}
                  onChange={(event) =>
                    setPjInput((prev) => ({
                      ...prev,
                      taxRegime: event.target.value as PjTaxRegime,
                    }))
                  }
                >
                  {(Object.keys(PJ_REGIME_LABELS) as PjTaxRegime[]).map((regime) => (
                    <option key={regime} value={regime}>
                      {PJ_REGIME_LABELS[regime].label}
                    </option>
                  ))}
                </select>
                <span className="field__helper">
                  {PJ_REGIME_LABELS[pjInput.taxRegime].description}
                </span>
              </div>

              <NumberField
                id="pj-accounting"
                label="Contabilidade mensal"
                prefix="R$"
                value={pjInput.accountingFee}
                step={20}
                onChange={(accountingFee) => setPjInput((prev) => ({ ...prev, accountingFee }))}
              />
              <NumberField
                id="pj-health"
                label="Plano de saúde particular"
                prefix="R$"
                value={pjInput.healthInsurance}
                step={50}
                onChange={(healthInsurance) =>
                  setPjInput((prev) => ({ ...prev, healthInsurance }))
                }
              />
              <NumberField
                id="pj-prolabore"
                label="Pró-labore mensal (base INSS 11%)"
                prefix="R$"
                value={pjInput.proLabore}
                step={100}
                helperText="Para Fator R (Anexo III), costuma ser ≥ 28% do faturamento"
                onChange={(proLabore) => setPjInput((prev) => ({ ...prev, proLabore }))}
              />
              <NumberField
                id="pj-other"
                label="Outros custos fixos (certificado, banco)"
                prefix="R$"
                value={pjInput.otherFixedCosts}
                step={25}
                onChange={(otherFixedCosts) =>
                  setPjInput((prev) => ({ ...prev, otherFixedCosts }))
                }
              />
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={pjInput.reserveForVacationAndThirteenth}
                onChange={(event) =>
                  setPjInput((prev) => ({
                    ...prev,
                    reserveForVacationAndThirteenth: event.target.checked,
                  }))
                }
              />
              <span>Descontar reserva própria para férias + 13º (~11,1%/mês)</span>
            </label>

            {summary.pj.exceedsMeiLimit ? (
              <div className="alert alert--warning" role="alert">
                <strong>Atenção ao limite do MEI:</strong> o faturamento anual de{' '}
                {formatBRL(pjInput.monthlyRevenue * 12)} excede o teto atual de R$ 81.000/ano.
                Considere simular no Simples Nacional (Anexo III).
              </div>
            ) : null}
          </section>
        </div>

        {/* Coluna de Resultados */}
        <div className="results-column">
          <section className="card card--verdict" aria-live="polite">
            <div className="verdict__top">
              <span className={`verdict__badge verdict__badge--${summary.winner}`}>
                {summary.winner === 'pj'
                  ? 'PJ mais vantajoso'
                  : summary.winner === 'clt'
                    ? 'CLT mais vantajoso'
                    : 'Empate técnico (< 3%)'}
              </span>
              <button type="button" className="secondary-button" onClick={handleCopySummary}>
                Copiar resumo
              </button>
            </div>

            {copyFeedback ? <p className="feedback-text">{copyFeedback}</p> : null}

            <p className="verdict__headline">
              {summary.winner === 'pj' ? (
                <>
                  No PJ você fica com <strong>{formatBRL(summary.monthlyDifference)}/mês</strong> a
                  mais ({formatBRL(summary.annualDifference)}/ano).
                </>
              ) : summary.winner === 'clt' ? (
                <>
                  Na CLT seu pacote rende{' '}
                  <strong>{formatBRL(Math.abs(summary.monthlyDifference))}/mês</strong> a mais (
                  {formatBRL(Math.abs(summary.annualDifference))}/ano).
                </>
              ) : (
                <>
                  As propostas são financeiramente equivalentes (diferença de{' '}
                  <strong>{formatBRL(Math.abs(summary.monthlyDifference))}/mês</strong>).
                </>
              )}
            </p>

            <div className="kpi-pair">
              <div className="kpi-box">
                <span className="kpi-box__label">Pacote CLT efetivo / mês</span>
                <strong className="kpi-box__value">
                  {formatBRL(summary.clt.effectiveMonthlyPackage)}
                </strong>
                <span className="kpi-box__sub">
                  Salário líquido em conta: {formatBRL(summary.clt.netMonthlySalary)}
                </span>
              </div>

              <div className="kpi-box kpi-box--highlight">
                <span className="kpi-box__label">Líquido PJ disponível / mês</span>
                <strong className="kpi-box__value">
                  {formatBRL(summary.pj.netMonthlyAvailable)}
                </strong>
                <span className="kpi-box__sub">
                  Alíquota efetiva: {formatPercent(summary.pj.taxRateApplied)}
                </span>
              </div>
            </div>

            <div className="bars" aria-label="Comparação visual mensal">
              <div className="bar-row">
                <div className="bar-row__labels">
                  <span>CLT efetivo</span>
                  <span>{formatBRL(summary.clt.effectiveMonthlyPackage)}</span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill bar-fill--clt" style={{ width: `${cltBarWidth}%` }} />
                </div>
              </div>
              <div className="bar-row">
                <div className="bar-row__labels">
                  <span>PJ líquido</span>
                  <span>{formatBRL(summary.pj.netMonthlyAvailable)}</span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill bar-fill--pj" style={{ width: `${pjBarWidth}%` }} />
                </div>
              </div>
            </div>

            <div className="breakeven-box">
              <span>Ponto de equilíbrio (Break-even):</span>
              <strong>
                Faturar {formatBRL(summary.breakEvenPjRevenue)}/mês no PJ empata com esta proposta
                CLT.
              </strong>
            </div>
          </section>

          <section className="card">
            <h3 className="card__subtitle">Detalhamento mensal</h3>
            <div className="breakdown-columns">
              <div>
                <h4 className="breakdown__heading">CLT</h4>
                <dl className="breakdown-list">
                  <div>
                    <dt>Salário bruto</dt>
                    <dd>{formatBRL(summary.clt.grossSalary)}</dd>
                  </div>
                  <div className="is-negative">
                    <dt>INSS progressivo</dt>
                    <dd>- {formatBRL(summary.clt.inss)}</dd>
                  </div>
                  <div className="is-negative">
                    <dt>
                      IRRF ({summary.clt.irrfMethod === 'simplified' ? 'simplificado' : 'legal'})
                    </dt>
                    <dd>- {formatBRL(summary.clt.irrf)}</dd>
                  </div>
                  <div className="is-positive">
                    <dt>13º + 1/3 férias (mensal)</dt>
                    <dd>
                      +{' '}
                      {formatBRL(
                        summary.clt.thirteenthMonthlyEquivalent +
                          summary.clt.vacationThirdMonthlyEquivalent,
                      )}
                    </dd>
                  </div>
                  <div className="is-positive">
                    <dt>Benefícios (VR/Saúde/Outros)</dt>
                    <dd>+ {formatBRL(summary.clt.totalBenefitsMonthly)}</dd>
                  </div>
                  {cltInput.includeFgtsInComparison ? (
                    <div className="is-positive">
                      <dt>FGTS (8%)</dt>
                      <dd>+ {formatBRL(summary.clt.fgtsMonthly)}</dd>
                    </div>
                  ) : null}
                </dl>
              </div>

              <div>
                <h4 className="breakdown__heading">PJ</h4>
                <dl className="breakdown-list">
                  <div>
                    <dt>Faturamento bruto</dt>
                    <dd>{formatBRL(summary.pj.monthlyRevenue)}</dd>
                  </div>
                  <div className="is-negative">
                    <dt>Impostos PJ ({formatPercent(summary.pj.taxRateApplied)})</dt>
                    <dd>- {formatBRL(summary.pj.monthlyTaxes)}</dd>
                  </div>
                  <div className="is-negative">
                    <dt>INSS pró-labore (11%)</dt>
                    <dd>- {formatBRL(summary.pj.inssProLabore)}</dd>
                  </div>
                  <div className="is-negative">
                    <dt>Custos fixos (contab./saúde)</dt>
                    <dd>- {formatBRL(summary.pj.fixedCostsTotal)}</dd>
                  </div>
                  {pjInput.reserveForVacationAndThirteenth ? (
                    <div className="is-negative">
                      <dt>Reserva férias + 13º</dt>
                      <dd>- {formatBRL(summary.pj.vacationReserve)}</dd>
                    </div>
                  ) : null}
                </dl>
              </div>
            </div>
          </section>

          <section className="card">
            <h3 className="card__subtitle">Salvar simulação neste navegador</h3>
            <div className="save-row">
              <input
                type="text"
                className="text-input"
                placeholder="Ex: Proposta Empresa X"
                aria-label="Nome da simulação"
                value={scenarioName}
                onChange={(event) => setScenarioName(event.target.value)}
              />
              <button type="button" className="primary-button" onClick={handleSaveScenario}>
                Salvar
              </button>
            </div>

            {savedScenarios.length > 0 ? (
              <ul className="scenario-list">
                {savedScenarios.map((item) => (
                  <li key={item.id} className="scenario-item">
                    <div>
                      <strong>{item.name}</strong>
                      <span className="scenario-item__meta">
                        {item.createdAt} • Melhor: {item.winner.toUpperCase()} (
                        {formatBRL(Math.abs(item.monthlyDifference))}/mês)
                      </span>
                    </div>
                    <div className="scenario-item__actions">
                      <button
                        type="button"
                        className="link-button"
                        onClick={() => handleLoadScenario(item)}
                      >
                        Carregar
                      </button>
                      <button
                        type="button"
                        className="link-button link-button--danger"
                        onClick={() => handleDeleteScenario(item.id)}
                      >
                        Remover
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty-hint">
                Nenhum cenário salvo ainda. Salve propostas para compará-las rapidamente depois.
              </p>
            )}
          </section>

          <SponsoredSlot variant="card" category="contabilidade" />
        </div>
      </div>

      <SponsoredSlot variant="horizontal" category="banco-pj" />
    </div>
  )
}
