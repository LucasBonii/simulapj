# SimulaPJ — Simulador CLT vs PJ & Calculadora Freelancer

> Projeto final da disciplina de **Integração Contínua (CI/CD)**: uma Single Page Application (SPA) desenvolvida com foco em automação completa de versionamento, qualidade, testes, segurança, build, deploy contínuo, monitoramento e containerização.

## 1. Sobre o projeto
O **SimulaPJ** é uma SPA voltada para profissionais de tecnologia e prestadores de serviço no Brasil que precisam comparar propostas de trabalho nos regimes **CLT** e **PJ**, além de calcular o **valor/hora ideal como freelancer**.

O foco técnico do projeto é demonstrar um processo completo e automatizado de **CI/CD**:
`Código → Git/PR → Dependências → Qualidade → Testes → Segurança → Build → Deploy → Monitoramento`

## 2. Serviço proposto
*(Em desenvolvimento — será detalhado na versão `v0.2.0`)*

## 3. Funcionalidades
- [ ] Comparador detalhado CLT vs PJ (INSS, IRRF, FGTS, 13º, férias, benefícios e Simples Nacional / Fator R)
- [ ] Calculadora de Valor/Hora Freelancer com metas de renda e custos fixos
- [ ] Simulação de cenários salvos localmente e compartilhamento de resumo
- [ ] Espaços previstos na interface para anúncios / parceiros patrocinados (contabilidade PJ, bancos digitais)

## 4. Tecnologias utilizadas
- **Frontend:** React 19, TypeScript, Vite
- **Qualidade & Análise Estática:** Oxlint, TypeScript (`tsc --noEmit`)
- **Testes:** Vitest + React Testing Library *(Fase 3)*
- **Segurança:** CodeQL (SAST), Gitleaks (Secret Scanning), `npm audit` + Dependabot (SCA) *(Fase 4)*
- **CI/CD & Deploy:** GitHub Actions + GitHub Pages *(Fases 3–5)*
- **Monitoramento:** GitHub Actions agendado (Health Check + abertura automática de Issue) *(Fase 6)*
- **Containerização (Bônus):** Docker multi-stage (Node + Nginx) + GitHub Container Registry (GHCR) *(Fase 7)*

## 5. Arquitetura da aplicação
*(Será detalhada conforme a implementação da SPA)*

## 6. Estratégia de branches e versionamento
Este projeto adota o **GitHub Flow** combinado com **Conventional Commits** e **Semantic Versioning (SemVer)**:

- `main`: branch principal, sempre em estado pronto para produção. Alterações entram exclusivamente via **Pull Request** com validações automatizadas do pipeline de CI.
- Branches de trabalho curtas e descritivas:
  - `feat/<descricao>` — novas funcionalidades
  - `ci/<descricao>` — criação ou evolução de workflows de CI/CD, segurança e monitoramento
  - `fix/<descricao>` — correções de bugs
  - `docs/<descricao>` — documentação
  - `chore/<descricao>` — configurações e manutenção
- **Mensagens de commit:** padrão [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `test:`, `ci:`, `docs:`, `chore:`).
- **Tags de versão:** marcos incrementais (`v0.1.0`, `v0.2.0`, ..., `v1.0.0`) acompanhando a evolução do projeto.

## 7. Pipeline CI/CD
*(Em construção incremental — Fases 3 a 7)*

## 8. Testes automatizados
*(Em construção — Fase 3)*

## 9. Qualidade de código
*(Em construção — Fase 3)*

## 10. Segurança
*(Em construção — Fase 4)*

## 11. Build e artefatos
*(Em construção — Fase 5)*

## 12. Deploy
*(Em construção — Fase 5)*

## 13. Monitoramento e observabilidade
*(Em construção — Fase 6)*

## 14. Docker (Bônus)
*(Em construção — Fase 7)*

## 15. Evidências
*(Será preenchido ao final do desenvolvimento com prints e links reais de execuções)*
