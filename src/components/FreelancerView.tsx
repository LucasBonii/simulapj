import { useMemo, useState } from 'react'
import { calculateFreelancerRate } from '../domain/freelancerCalculator'
import { formatBRL } from '../domain/taxTables'
import type { FreelancerInput } from '../domain/types'
import { NumberField } from './NumberField'
import { SponsoredSlot } from './SponsoredSlot'

const INITIAL_FREELANCER: FreelancerInput = {
  desiredMonthlyNet: 9000,
  monthlyFixedCosts: 1200,
  taxPercentage: 6,
  vacationWeeksPerYear: 4,
  billableHoursPerDay: 6,
  workDaysPerMonth: 20,
  projectEstimatedHours: 40,
}

export function FreelancerView() {
  const [input, setInput] = useState<FreelancerInput>(INITIAL_FREELANCER)
  const result = useMemo(() => calculateFreelancerRate(input), [input])

  return (
    <div className="view-stack">
      <div className="comparison-grid">
        <section className="card" aria-labelledby="freela-heading">
          <span className="pill pill--pj">Precificação Freelancer</span>
          <h2 id="freela-heading" className="card__title">
            Parâmetros da sua operação
          </h2>

          <div className="fields-grid">
            <NumberField
              id="freela-net"
              label="Meta de renda líquida mensal"
              prefix="R$"
              value={input.desiredMonthlyNet}
              step={250}
              onChange={(desiredMonthlyNet) =>
                setInput((prev) => ({ ...prev, desiredMonthlyNet }))
              }
            />
            <NumberField
              id="freela-costs"
              label="Custos fixos mensais (contab., ferramentas, saúde)"
              prefix="R$"
              value={input.monthlyFixedCosts}
              step={50}
              onChange={(monthlyFixedCosts) =>
                setInput((prev) => ({ ...prev, monthlyFixedCosts }))
              }
            />
            <NumberField
              id="freela-tax"
              label="Alíquota estimada de imposto"
              suffix="%"
              value={input.taxPercentage}
              min={0}
              max={50}
              step={0.5}
              onChange={(taxPercentage) => setInput((prev) => ({ ...prev, taxPercentage }))}
            />
            <NumberField
              id="freela-vacation"
              label="Semanas de descanso/férias por ano"
              suffix="sem"
              value={input.vacationWeeksPerYear}
              min={0}
              max={12}
              onChange={(vacationWeeksPerYear) =>
                setInput((prev) => ({ ...prev, vacationWeeksPerYear }))
              }
            />
            <NumberField
              id="freela-hours"
              label="Horas faturáveis por dia"
              suffix="h"
              value={input.billableHoursPerDay}
              min={1}
              max={16}
              helperText="Desconte reuniões comerciais e tarefas administrativas"
              onChange={(billableHoursPerDay) =>
                setInput((prev) => ({ ...prev, billableHoursPerDay }))
              }
            />
            <NumberField
              id="freela-days"
              label="Dias trabalhados por mês"
              suffix="dias"
              value={input.workDaysPerMonth}
              min={1}
              max={31}
              onChange={(workDaysPerMonth) => setInput((prev) => ({ ...prev, workDaysPerMonth }))}
            />
            <NumberField
              id="freela-project"
              label="Estimativa de horas de um projeto"
              suffix="h"
              value={input.projectEstimatedHours}
              min={1}
              step={4}
              onChange={(projectEstimatedHours) =>
                setInput((prev) => ({ ...prev, projectEstimatedHours }))
              }
            />
          </div>
        </section>

        <div className="results-column">
          <section className="card card--verdict" aria-live="polite">
            <span className="verdict__badge verdict__badge--pj">Valor recomendado</span>
            <p className="verdict__headline">
              Cobre pelo menos <strong>{formatBRL(result.minimumHourlyRate)}/hora</strong> para
              atingir sua meta mantendo férias remuneradas e impostos em dia.
            </p>

            <div className="kpi-pair">
              <div className="kpi-box kpi-box--highlight">
                <span className="kpi-box__label">Valor/Hora mínimo</span>
                <strong className="kpi-box__value">{formatBRL(result.minimumHourlyRate)}</strong>
                <span className="kpi-box__sub">
                  Base: {result.billableHoursPerMonth}h faturáveis/mês
                </span>
              </div>
              <div className="kpi-box">
                <span className="kpi-box__label">Valor da diária</span>
                <strong className="kpi-box__value">{formatBRL(result.dailyRate)}</strong>
                <span className="kpi-box__sub">{input.billableHoursPerDay}h faturáveis/dia</span>
              </div>
            </div>

            <div className="breakeven-box">
              <span>Orçamento sugerido para {input.projectEstimatedHours}h de projeto:</span>
              <strong>{formatBRL(result.projectEstimate)}</strong>
            </div>

            <dl className="breakdown-list" style={{ marginTop: '1rem' }}>
              <div>
                <dt>Faturamento mensal necessário</dt>
                <dd>{formatBRL(result.requiredMonthlyRevenue)}</dd>
              </div>
              <div className="is-negative">
                <dt>Impostos mensais estimados ({input.taxPercentage}%)</dt>
                <dd>{formatBRL(result.estimatedMonthlyTax)}</dd>
              </div>
              <div>
                <dt>Provisão mensal de férias</dt>
                <dd>{formatBRL(result.vacationReserveMonthly)}</dd>
              </div>
            </dl>
          </section>

          <SponsoredSlot variant="card" category="seguro" />
        </div>
      </div>
    </div>
  )
}
