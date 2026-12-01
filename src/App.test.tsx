import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { App } from './App'

describe('App — SimulaPJ SPA integração de interface', () => {
  it('renderiza o comparador CLT vs PJ por padrão com espaços publicitários previstos', async () => {
    const user = userEvent.setup()
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {})
    render(<App />)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /Compare propostas CLT e PJ/i,
    )
    expect(screen.getByRole('tab', { name: 'CLT vs PJ' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText(/Espaço Publicitário • Parceiro Contábil/i)).toBeInTheDocument()
    expect(screen.getByText(/Conteúdo Patrocinado • Conta PJ/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Simular abertura PJ/i }))
    expect(alertSpy).toHaveBeenCalledTimes(1)
    alertSpy.mockRestore()
  })

  it('recalcula em tempo real ao editar campos CLT, PJ e checkboxes', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Edita inputs CLT
    fireEvent.change(screen.getByLabelText(/Salário bruto mensal/i), { target: { value: '15000' } })
    fireEvent.change(screen.getByLabelText(/Dependentes/i), { target: { value: '2' } })
    fireEvent.change(screen.getByLabelText(/VR \/ VA mensal/i), { target: { value: '1500' } })
    fireEvent.change(screen.getByLabelText(/Plano de saúde \(valor estimado\)/i), {
      target: { value: '900' },
    })
    fireEvent.change(screen.getByLabelText(/Outros benefícios/i), { target: { value: '300' } })
    await user.click(screen.getByLabelText(/Incluir depósito mensal do FGTS/i))

    // Edita inputs PJ para um valor baixo → CLT vence
    fireEvent.change(screen.getByLabelText(/Faturamento mensal bruto/i), {
      target: { value: '10000' },
    })
    fireEvent.change(screen.getByLabelText(/Contabilidade mensal/i), { target: { value: '300' } })
    fireEvent.change(screen.getByLabelText(/Plano de saúde particular/i), {
      target: { value: '800' },
    })
    fireEvent.change(screen.getByLabelText(/Pró-labore mensal/i), { target: { value: '2800' } })
    fireEvent.change(screen.getByLabelText(/Outros custos fixos/i), { target: { value: '200' } })
    await user.click(screen.getByLabelText(/Descontar reserva própria para férias/i))

    expect(screen.getByText('CLT mais vantajoso')).toBeInTheDocument()
  })

  it('alterna para a aba Valor/Hora Freelancer, edita parâmetros e volta para CLT vs PJ', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('tab', { name: 'Valor/Hora Freelancer' }))

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /Calcule seu valor\/hora mínimo/i,
    )
    expect(screen.getByText('Valor/Hora mínimo')).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText(/Meta de renda líquida mensal/i), {
      target: { value: '12000' },
    })
    fireEvent.change(screen.getByLabelText(/Custos fixos mensais/i), {
      target: { value: '1500' },
    })
    fireEvent.change(screen.getByLabelText(/Alíquota estimada de imposto/i), {
      target: { value: '10' },
    })
    fireEvent.change(screen.getByLabelText(/Semanas de descanso/i), { target: { value: '4' } })
    fireEvent.change(screen.getByLabelText(/Horas faturáveis por dia/i), { target: { value: '5' } })
    fireEvent.change(screen.getByLabelText(/Dias trabalhados por mês/i), {
      target: { value: '20' },
    })
    fireEvent.change(screen.getByLabelText(/Estimativa de horas de um projeto/i), {
      target: { value: '50' },
    })

    expect(screen.getByText(/Orçamento sugerido para 50h de projeto/i)).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'CLT vs PJ' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /Compare propostas CLT e PJ/i,
    )
  })

  it('exibe alerta de teto do MEI quando faturamento excede R$ 81.000/ano', async () => {
    const user = userEvent.setup()
    render(<App />)

    const regimeSelect = screen.getByLabelText(/Regime tributário/i)
    await user.selectOptions(regimeSelect, 'mei')

    expect(screen.getByRole('alert')).toHaveTextContent(/Atenção ao limite do MEI/i)
  })

  it('permite salvar, carregar e remover um cenário localmente', async () => {
    const user = userEvent.setup()
    render(<App />)

    const nameInput = screen.getByLabelText(/Nome da simulação/i)
    await user.type(nameInput, 'Proposta Startup XYZ')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(screen.getByText('Proposta Startup XYZ')).toBeInTheDocument()

    // Altera para Sênior e recarrega o cenário salvo (Pleno 8k)
    await user.click(screen.getByRole('button', { name: /Sênior/i }))
    expect(screen.getByLabelText(/Salário bruto mensal/i)).toHaveValue(14000)

    await user.click(screen.getByRole('button', { name: 'Carregar' }))
    expect(screen.getByLabelText(/Salário bruto mensal/i)).toHaveValue(8000)

    await user.click(screen.getByRole('button', { name: 'Remover' }))
    expect(screen.queryByText('Proposta Startup XYZ')).not.toBeInTheDocument()
  })

  it('aplica presets rápidos e copia resumo formatado', async () => {
    const user = userEvent.setup()
    const writeTextMock = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: writeTextMock },
      configurable: true,
    })

    render(<App />)

    await user.click(screen.getByRole('button', { name: /Sênior/i }))
    expect(screen.getByLabelText(/Salário bruto mensal/i)).toHaveValue(14000)

    await user.click(screen.getByRole('button', { name: 'Copiar resumo' }))
    expect(writeTextMock).toHaveBeenCalledTimes(1)
    expect(screen.getByText(/Resumo copiado/i)).toBeInTheDocument()
  })
})
