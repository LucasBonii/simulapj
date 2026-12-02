import { useState } from 'react'
import './App.css'
import { CltVsPjView } from './components/CltVsPjView'
import { FreelancerView } from './components/FreelancerView'

type ActiveTab = 'clt-vs-pj' | 'freelancer'

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('clt-vs-pj')

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container topbar__inner">
          <div className="brand">
            <span className="brand__mark" aria-hidden="true">
              SP
            </span>
            <div>
              <strong className="brand__name">SimulaPJ</strong>
              <span className="brand__tagline">Comparador CLT vs PJ &amp; Precificação</span>
            </div>
          </div>

          <nav className="tabs" role="tablist" aria-label="Ferramentas do SimulaPJ">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'clt-vs-pj'}
              className={`tab ${activeTab === 'clt-vs-pj' ? 'tab--active' : ''}`}
              onClick={() => setActiveTab('clt-vs-pj')}
            >
              CLT vs PJ
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'freelancer'}
              className={`tab ${activeTab === 'freelancer' ? 'tab--active' : ''}`}
              onClick={() => setActiveTab('freelancer')}
            >
              Valor/Hora Freelancer
            </button>
          </nav>
        </div>
      </header>

      <main className="container main-content">
        <section className="hero">
          <h1 className="hero__title">
            {activeTab === 'clt-vs-pj'
              ? 'Compare propostas CLT e PJ com números reais.'
              : 'Calcule seu valor/hora mínimo como freelancer.'}
          </h1>
          <p className="hero__subtitle">
            {activeTab === 'clt-vs-pj'
              ? 'Simule INSS progressivo, IRRF com desconto simplificado automático, FGTS, 13º, férias, benefícios e alíquotas do Simples Nacional ou Lucro Presumido.'
              : 'Defina sua meta líquida, inclua férias remuneradas, impostos e custos fixos para precificar projetos sem perder margem.'}
          </p>
        </section>

        {activeTab === 'clt-vs-pj' ? <CltVsPjView /> : <FreelancerView />}
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <p>
            <strong>SimulaPJ</strong> — Projeto acadêmico de Integração Contínua (CI/CD). Os
            cálculos têm caráter educativo e estimativo; consulte um contador para decisões fiscais.
          </p>
          <span className="footer__badge">SPA 100% client-side • v0.5.0</span>
        </div>
      </footer>
    </div>
  )
}

export default App
