interface SponsoredSlotProps {
  variant: 'horizontal' | 'card'
  category: 'contabilidade' | 'banco-pj' | 'seguro'
}

const SPONSOR_CONTENT = {
  contabilidade: {
    badge: 'Espaço Publicitário • Parceiro Contábil',
    title: 'Abra seu CNPJ com Fator R otimizado a partir de 6% no Simples',
    description:
      'Espaço reservado para anunciantes de contabilidade digital especializada em profissionais de tecnologia e serviços.',
    cta: 'Simular abertura PJ (demo)',
    dimensions: 'Slot nativo • Monetização prevista',
  },
  'banco-pj': {
    badge: 'Conteúdo Patrocinado • Conta PJ',
    title: 'Conta PJ sem tarifa mensal e emissão gratuita de boletos',
    description:
      'Área planejada para parcerias com bancos digitais e plataformas de câmbio para recebimento internacional.',
    cta: 'Conhecer parceiro (demo)',
    dimensions: 'Slot banner • 728×90 responsivo',
  },
  seguro: {
    badge: 'Espaço Publicitário • Benefícios PJ',
    title: 'Plano de saúde empresarial para MEI e PJ com até 35% de economia',
    description:
      'Espaço demonstrativo para monetização via afiliados de saúde e previdência privada para autônomos.',
    cta: 'Cotar plano PJ (demo)',
    dimensions: 'Slot lateral • 300×250 responsivo',
  },
} as const

export function SponsoredSlot({ variant, category }: SponsoredSlotProps) {
  const item = SPONSOR_CONTENT[category]

  return (
    <aside
      className={`sponsored sponsored--${variant}`}
      aria-label={`Anúncio ilustrativo: ${item.title}`}
    >
      <div className="sponsored__header">
        <span className="sponsored__badge">{item.badge}</span>
        <span className="sponsored__meta">{item.dimensions}</span>
      </div>
      <div className="sponsored__body">
        <div>
          <h3 className="sponsored__title">{item.title}</h3>
          <p className="sponsored__description">{item.description}</p>
        </div>
        <button
          type="button"
          className="sponsored__cta"
          onClick={() => {
            window.alert(
              'Este é um espaço demonstrativo de monetização previsto na arquitetura da SPA SimulaPJ.',
            )
          }}
        >
          {item.cta}
        </button>
      </div>
    </aside>
  )
}
