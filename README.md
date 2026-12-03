# SimulaPJ — Simulador CLT vs PJ & Calculadora Freelancer

[![CI/CD Pipeline](https://github.com/LucasBonii/simulapj/actions/workflows/ci.yml/badge.svg)](https://github.com/LucasBonii/simulapj/actions/workflows/ci.yml)
[![CodeQL SAST](https://github.com/LucasBonii/simulapj/actions/workflows/codeql.yml/badge.svg)](https://github.com/LucasBonii/simulapj/actions/workflows/codeql.yml)
[![Monitoramento & Health Check](https://github.com/LucasBonii/simulapj/actions/workflows/monitor.yml/badge.svg)](https://github.com/LucasBonii/simulapj/actions/workflows/monitor.yml)

**Aplicação publicada:** [https://lucasbonii.github.io/simulapj/](https://lucasbonii.github.io/simulapj/)

> Projeto final da disciplina de **Integração Contínua (CI/CD)**: uma Single Page Application (SPA) desenvolvida com foco em automação completa de versionamento, qualidade, testes, segurança, build, deploy contínuo, monitoramento e containerização.

## 1. Sobre o projeto
O **SimulaPJ** é uma SPA voltada para profissionais de tecnologia e prestadores de serviço no Brasil que precisam comparar propostas de trabalho nos regimes **CLT** e **PJ**, além de calcular o **valor/hora ideal como freelancer**.

O foco técnico do projeto é demonstrar um processo completo e automatizado de **CI/CD**:
`Código → Git/PR → Dependências → Qualidade → Testes → Segurança → Build → Deploy → Monitoramento`

## 2. Serviço proposto
O **SimulaPJ** resolve uma dúvida real e frequente no mercado brasileiro: *"vale mais a pena aceitar uma proposta CLT ou PJ, e quanto devo cobrar por hora como freelancer?"*.

Como produto Web com potencial de monetização, a interface prevê **espaços publicitários e de conteúdo patrocinado** dedicados a parceiros estratégicos do público-alvo (contabilidades digitais, contas PJ sem tarifa e planos de saúde empresariais), implementados de forma ilustrativa pelo componente `SponsoredSlot`.

## 3. Funcionalidades
- [x] **Comparador CLT vs PJ:** cálculo progressivo de INSS por faixas, IRRF com seleção automática entre dedução legal e desconto simplificado, 13º salário, 1/3 de férias, FGTS (opcional) e benefícios (VR/VA, plano de saúde, outros).
- [x] **Múltiplos regimes PJ:** Simples Nacional (Anexo III com Fator R e Anexo V), Lucro Presumido e MEI (com alerta automático quando o faturamento anual excede o teto de R\$ 81.000).
- [x] **Ponto de equilíbrio (Break-even):** calcula automaticamente qual faturamento mensal PJ empata com o pacote CLT informado.
- [x] **Calculadora de Valor/Hora Freelancer:** estima valor/hora mínimo, diária e orçamento de projeto considerando meta líquida, férias remuneradas, impostos e custos fixos.
- [x] **Cenários rápidos, persistência local e compartilhamento:** presets prontos (Júnior, Pleno, Sênior), salvamento no `localStorage` e botão para copiar resumo formatado.
- [x] **Espaços previstos para monetização:** banners e cards patrocinados demonstrativos integrados ao layout.

## 4. Tecnologias utilizadas
- **Frontend:** React 19, TypeScript, Vite
- **Qualidade & Análise Estática:** Oxlint, TypeScript (`tsc -b`)
- **Testes:** Vitest + React Testing Library *(Fase 3)*
- **Segurança:** CodeQL (SAST), Gitleaks (Secret Scanning), `npm audit` + Dependabot (SCA) *(Fase 4)*
- **CI/CD & Deploy:** GitHub Actions + GitHub Pages *(Fases 3–5)*
- **Monitoramento:** GitHub Actions agendado (Health Check + abertura automática de Issue) *(Fase 6)*
- **Containerização (Bônus):** Docker multi-stage (Node + Nginx) + GitHub Container Registry (GHCR) *(Fase 7)*

## 5. Arquitetura da aplicação
A aplicação foi estruturada com separação clara entre **regras de negócio puras** (`src/domain/`) e **camada de apresentação React** (`src/components/`), facilitando testes unitários determinísticos e manutenção:

```text
src/
├── domain/
│   ├── types.ts                # Contratos TypeScript de entrada e saída
│   ├── taxTables.ts            # Tabelas progressivas INSS/IRRF, Simples Nacional e formatadores
│   ├── cltCalculator.ts        # Motor de cálculo do pacote efetivo CLT
│   ├── pjCalculator.ts         # Motor de cálculo líquido PJ e validação do teto MEI
│   ├── comparison.ts           # Comparativo CLT vs PJ e busca binária de break-even
│   ├── freelancerCalculator.ts # Precificação de valor/hora, diária e projeto
│   └── storage.ts              # Persistência segura no localStorage e exportação de resumo
├── components/
│   ├── NumberField.tsx         # Campo numérico acessível com prefixo/sufixo
│   ├── CltVsPjView.tsx         # Tela principal do comparador CLT vs PJ
│   ├── FreelancerView.tsx      # Tela da calculadora Freelancer
│   └── SponsoredSlot.tsx       # Espaços publicitários / conteúdo patrocinado
└── App.tsx                     # Shell SPA com navegação por abas
```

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
O pipeline principal está definido em [`.github/workflows/ci.yml`](.github/workflows/ci.yml) e é disparado automaticamente em todo `push` e `pull_request` direcionado à branch `main`:

```mermaid
flowchart LR
  A[Commit / Pull Request] --> B[Qualidade: Oxlint + TypeScript]
  A --> C[Testes: Vitest + Cobertura]
  A --> S[Segurança: npm audit + Dependency Review + Gitleaks]
  A --> Q[SAST: GitHub CodeQL]
  B --> D[Build & Artefato dist/]
  C --> D
  S --> D
  D -->|somente na branch main| E[Deploy: GitHub Pages]
  D --> F[Docker: Build + Smoke Test]
  F -->|somente na branch main| G[Publish: GHCR ghcr.io]
```

- **Fail-fast / Quality Gate:** O job `build` declara `needs: [quality, test, security]`. Qualquer erro de lint, tipagem, teste quebrado, cobertura abaixo do mínimo, vulnerabilidade alta/crítica ou segredo exposto interrompe o pipeline e impede o avanço da entrega.
- **Instalação determinística:** Todos os jobs utilizam `npm ci` com cache do `package-lock.json`.

## 8. Testes automatizados
Os testes são executados com **Vitest** e **React Testing Library** (`jsdom`), divididos em:
- **Testes unitários de domínio** (`src/domain/*.test.ts`): validam faixas progressivas de INSS, teto previdenciário, IRRF (dedução legal vs desconto simplificado), alíquotas do Simples Nacional/Lucro Presumido/MEI, cálculo de break-even, calculadora freelancer e persistência resiliente no `localStorage`.
- **Testes de integração de UI** (`src/App.test.tsx`): validam navegação entre abas, recálculos em tempo real, alerta de limite MEI, presets rápidos, salvamento/remoção de cenários e presença dos espaços patrocinados.

### Critérios automatizados de cobertura (`vitest.config.ts`)
O pipeline exige os seguintes patamares mínimos via provider `v8` (falhando automaticamente caso caiam abaixo da meta):
- **Lines:** ≥ 80%
- **Statements:** ≥ 80%
- **Functions:** ≥ 80%
- **Branches:** ≥ 75%

Comandos locais:
```bash
npm run test           # Executa toda a suíte
npm run test:coverage  # Executa com relatório e validação de thresholds
```

## 9. Qualidade de código
A verificação estática ocorre em duas camadas complementares no job `quality`:
1. **Oxlint (`.oxlintrc.json`) com `--deny-warnings`:** executa mais de 150 regras de `correctness`, `suspicious`, `perf`, React Hooks, proibição de `any` explícito (`typescript/no-explicit-any`) e proibição de `console.log` em produção (`no-console`). Qualquer aviso ou erro bloqueia o pipeline.
2. **TypeScript em modo `strict` (`npm run typecheck`):** valida tipos, variáveis/parâmetros não utilizados e exaustividade de `switch` via `tsc -b --noEmit`.

## 10. Segurança
O pipeline incorpora controles em múltiplas camadas cobrindo código-fonte, dependências, segredos e cadeia de suprimentos (*supply chain*):

| Camada | Ferramenta | Onde executa | Justificativa técnica |
| :--- | :--- | :--- | :--- |
| **SAST (Análise Estática de Segurança)** | **GitHub CodeQL** (`+security-extended`) | `.github/workflows/codeql.yml` (PR, push e cron semanal) | Análise semântica profunda de fluxo de dados em TypeScript/React (detecta XSS, prototype pollution, regex DoS, etc.) com integração nativa à aba *Security → Code scanning* (SARIF) e custo zero em repositórios públicos. |
| **SCA (Análise de Dependências)** | **`npm audit --audit-level=high`** | `.github/workflows/ci.yml` (job `security`) | Verifica vulnerabilidades conhecidas (CVEs) em toda a árvore do `package-lock.json`, falhando o build se houver severidade alta ou crítica. |
| **Supply Chain em PRs** | **GitHub Dependency Review Action** | `.github/workflows/ci.yml` (em Pull Requests) | Bloqueia automaticamente PRs que introduzam novas dependências com vulnerabilidades altas/críticas antes mesmo do merge. |
| **Secret Scanning** | **Gitleaks v8.21.2** (`--redact`) | `.github/workflows/ci.yml` (com `fetch-depth: 0`) | Varre tanto o código atual quanto todo o histórico de commits em busca de chaves de API, tokens e credenciais hardcoded, interrompendo o pipeline em caso de vazamento. |
| **Atualização Contínua de Dependências** | **Dependabot** | `.github/dependabot.yml` | Monitora semanalmente pacotes `npm` e ações do `github-actions`, abrindo PRs automatizados contra vulnerabilidades na cadeia de suprimentos. |

### Gestão de Secrets, Variáveis e Menor Privilégio
- **Zero credenciais no código-fonte:** a aplicação é 100% client-side e não armazena chaves sensíveis; o arquivo [`.env.example`](.env.example) documenta o padrão seguro para variáveis públicas (`VITE_*`).
- **Permissões mínimas (`permissions:`):** cada workflow declara explicitamente apenas os escopos estritamente necessários (ex.: `contents: read` no CI; `security-events: write` apenas no CodeQL), reduzindo a superfície de ataque do `GITHUB_TOKEN`.

## 11. Build e artefatos
- **Como o build é realizado:** o comando `npm run build` executa primeiro a compilação/verificação de tipos TypeScript (`tsc -b`) e em seguida o empacotamento com **Vite** (`vite build`), aplicando transpilação, *tree-shaking*, minificação e *content hashing* nos arquivos estáticos. O caminho base é parametrizado via `VITE_BASE_PATH` em [`vite.config.ts`](vite.config.ts) (`/simulapj/` no GitHub Pages e `/` localmente/Docker).
- **Quais arquivos constituem o artefato (`dist/`):**
  - `dist/index.html` — ponto de entrada da SPA com referências aos bundles com hash;
  - `dist/404.html` — cópia de fallback para roteamento SPA no GitHub Pages;
  - `dist/assets/index-<hash>.js` e `dist/assets/index-<hash>.css` — código JavaScript e CSS minificados com *cache busting*;
  - `dist/favicon.svg` — ícone da aplicação;
  - `dist/build-info.json` — manifesto gerado pelo pipeline contendo versão (`package.json`), hash do commit (`GITHUB_SHA`), branch e data/hora UTC do build.
- **Em qual etapa do pipeline é produzido:** no job **`Build da Aplicação`** de [`.github/workflows/ci.yml`](.github/workflows/ci.yml), executado **somente após** a aprovação dos jobs `quality`, `test` e `security`.
- **Como o artefato é utilizado na publicação:** seguimos o princípio ***Build Once, Deploy Anywhere***. O job `build` armazena o diretório `dist/` tanto como artefato versionado no GitHub Actions (`simulapj-dist-<sha>`, retido por 30 dias para auditoria) quanto como artefato imutável do GitHub Pages (`actions/upload-pages-artifact@v3`). O job `deploy` apenas publica esse mesmo artefato, sem recompilar o código.

## 12. Deploy
- **Serviço de hospedagem:** **GitHub Pages** (gratuito, HTTPS automático e nativamente integrado ao GitHub Actions).
- **URL pública:** [https://lucasbonii.github.io/simulapj/](https://lucasbonii.github.io/simulapj/)
- **Gatilho e proteção:** o job `Deploy (GitHub Pages)` executa exclusivamente quando uma alteração é integrada na branch **`main`** (`if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'`) e após aprovação integral de qualidade, testes, segurança e build. Pull Requests validam e geram o artefato, mas nunca alteram produção.
- **Autenticação segura:** utiliza o ambiente protegido `github-pages` e token OIDC efêmero (`permissions: pages: write, id-token: write`), eliminando a necessidade de tokens estáticos ou chaves SSH de deploy.

## 13. Monitoramento e observabilidade
O projeto separa claramente duas responsabilidades distintas da engenharia de entrega:
- **CI/CD (`ci.yml`):** valida se uma **nova versão** está pronta e pode ser entregue em produção.
- **Monitoramento pós-deploy (`monitor.yml`):** verifica continuamente se a **versão já publicada** permanece disponível e íntegra para os usuários finais.

### Como funciona o workflow [`.github/workflows/monitor.yml`](.github/workflows/monitor.yml)
```mermaid
flowchart LR
  A[GitHub Actions Cron 6h / Manual] --> B[Aplicação publicada no GitHub Pages]
  B --> C[Health Check com até 3 tentativas]
  C -->|HTTP 200 + HTML válido + build-info.json| D[Sucesso no Summary e fecha Issue se existir]
  C -->|Falha persistente| E[Abre/atualiza GitHub Issue label monitoring e falha workflow]
```

### Critérios que definem se a aplicação está disponível ou indisponível
1. **Disponibilidade HTTP:** requisição `GET` em `https://lucasbonii.github.io/simulapj/` deve responder `HTTP 200` dentro do timeout de 15s (com medição de latência em ms).
2. **Integridade de conteúdo da SPA:** o HTML retornado deve conter o título esperado (`SimulaPJ`), o container React (`id="root"`) e referências aos assets compilados (`assets/`).
3. **Verificação de rastreabilidade (`build-info.json`):** valida que o manifesto JSON publicado está acessível e corresponde ao aplicativo `simulapj`, registrando versão e commit ativos em produção.
4. **Resiliência (retentativas):** em caso de erro momentâneo, realiza até **3 tentativas** com intervalo de 10 segundos antes de declarar incidente.
5. **Gestão automatizada de incidentes:**
   - **Queda detectada:** cria automaticamente uma **GitHub Issue** com a label `monitoring` contendo status HTTP, motivo, tentativas e link para os logs (ou comenta na Issue já aberta, evitando duplicação) e falha o workflow (disparando notificação do GitHub Actions).
   - **Recuperação detectada:** ao voltar a responder corretamente em execução posterior, comenta os dados de recuperação e **fecha a Issue automaticamente**.
   - Também suporta execução manual (`workflow_dispatch`) com parâmetro `target_url` para testes controlados de simulação de queda.

## 14. Docker (Bônus)
A aplicação conta com containerização completa e automatizada no pipeline de CI/CD, sem dependência de serviços pagos:

- **Multi-stage [`Dockerfile`](Dockerfile):**
  1. **Estágio `builder` (`node:24-alpine`):** instala dependências com `npm ci` e gera o artefato otimizado (`dist/`) com `VITE_BASE_PATH=/`.
  2. **Estágio `runtime` (`nginxinc/nginx-unprivileged:1.27-alpine`):** imagem enxuta e executada como **usuário não-root** na porta `8080`, contendo apenas os arquivos estáticos compilados e a configuração [`docker/nginx.conf`](docker/nginx.conf) (compressão Gzip, fallback SPA, headers de segurança e endpoint `/healthz` monitorado por `HEALTHCHECK` nativo).
- **Integração no pipeline ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)):**
  - Em todo **Pull Request** e **push**, o job `Docker (Build, Smoke Test & GHCR)` constrói a imagem, sobe um container real e valida via HTTP tanto `/healthz` quanto o HTML da SPA (`SimulaPJ`).
  - Na branch **`main`**, após o smoke test passar, a imagem é publicada automaticamente no **GitHub Container Registry (GHCR)** (`ghcr.io/lucasbonii/simulapj`) com tags `latest`, `main` e `sha-<commit>`, utilizando apenas o `GITHUB_TOKEN` com permissão mínima `packages: write`.

### Como executar via Docker localmente
**Opção 1 — Usando a imagem publicada no GHCR:**
```bash
docker run --rm -p 8080:8080 ghcr.io/lucasbonii/simulapj:latest
# Acesse http://localhost:8080 e http://localhost:8080/healthz
```

**Opção 2 — Construindo localmente a partir do `Dockerfile`:**
```bash
docker build -t simulapj:local .
docker run --rm -p 8080:8080 simulapj:local
```

## 15. Evidências
*(Será preenchido ao final do desenvolvimento com prints e links reais de execuções)*
