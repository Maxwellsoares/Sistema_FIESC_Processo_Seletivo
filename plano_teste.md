
## Plano de Testes — PriorityFlow
**Versão:** 1.0

### Objetivo
Garantir que a aplicação PriorityFlow atende os requisitos funcionais essenciais de criação, classificação e gerenciamento de tickets, com máxima cobertura possível a curto prazo.

### Escopo
- Fluxo de criação de tickets (form).
- Processamento automático (botão Processar Fila / Transferir individual).
- Alteração manual de urgência.
- Voltar ticket para pendentes.
- Limpar filas.
- Marcar BAIXA como atendido.
- Persistência via `localStorage`.
- Regras de classificação automática (palavras-chave + regras por tipo).

### Estratégia geral (curto prazo — prioridades)
1. **Smoke & Sanity (imediato)** — validar que a aplicação abre, formulário funciona, botões principais existem e não quebram fluxo.
2. **E2E (prioridade alta)** — usar Cypress para cobrir cenários críticos listados em `docs/features/*.feature` (cobertura funcional).
3. **Unit tests (média)** — testes JS/Node para `classificarAutomatico()` (lógica determinística) — JEST.
4. **Integração (média)** — verificar integração entre UI e lógica de classificação (mock/localStorage).
5. **Manual exploratory (contínuo)** — testes manuais para UX/ACEs e regressões visuais.
6. **Acessibilidade básica (baixa)** — validação com axe / Lighthouse.
7. **Performance & Security (opcional/baixa)** — testes rápidos (bundle size, XSS básico).

### Estrutura de arquivos de testes sugerida
- `cypress/e2e/priorityflow.cy.js` — testes E2E baseados em `docs/features/*.feature` (convertidos/implementados).
- `tests/unit/classify.test.js` — Jest unitários cobrindo regras de classificação.
- `docs/test-plan.md` — este arquivo.

### Prioridades (curto prazo)
1. E2E: cenários do Gherkin (criar/processar/transferir/alterar/voltar/limpar/toggle).
2. Unit: cobertura completa da função `classificarAutomatico()` incluindo variações de texto (acentos, maiúsculas/minúsculas) e rebaixamentos por tipo.
3. Fixes: consertar problemas detectados nos testes (ex.: toggle visível).
4. Repetir E2E (regressão) após correções.

---

## Cobertura alvo
- **Funcional (E2E):** 90% dos fluxos críticos.
- **Unidades (logic):** 100% das branches principais da função de classificação.
- **Integração:** 70% dos pontos onde UI + lógica interagem (processar, transferir, limpar).

---

## Testes de Caixa Branca (RQNF13)
*Executados ou planejados:*
- Unit tests para `classificarAutomatico()` cobrindo:
  - Detecção de palavras-chave críticas, altas e médias.
  - Rebaixamentos por tipo: Premium (default MEDIA), Básico (rebaixa), Gratuito (rebaixa).
  - Normalização de texto (remoção de acentos, case-insensitive).
  - Branches de fallback.
- Ferramenta: Jest (Node).

**Local:** `tests/unit/classify.test.js`

---

## Testes de Caixa Preta (RQNF13)
*Executados ou planejados:*
- E2E com Cypress cobrindo todos os cenários do arquivo Gherkin:
  - criação, processamento, transferência, alteração de urgência, voltar, limpar, marcar atendido.
- Testes manuais seguindo cenários Gherkin.
- Validação de mensagens exibidas e elementos DOM.

**Local:** `cypress/e2e/priorityflow.cy.js`

---

## Categorias de testes executadas (RQNF14)
- Testes Funcionais (E2E + unit).
- Testes de Regressão (E2E automatizados).
- Testes de Integração (UI + lógica + localStorage).
- Testes de Usabilidade (manual, curto prazo).
- Testes de Acessibilidade (básico — Lighthouse / axe).
- Testes de Segurança básicos (quick checks: CSP header já definido no HTML).
- Testes de Performance mínimos (tempo de renderização local).

---

## Indicadores e Métricas
- **Tempo de execução E2E:** meta < 3 min para suíte crítica.
- **Cobertura unitária:** meta 90% nas funções core.
- **Taxa de falhas em PR CI:** 0% para testes críticos.

---

## Como executar (curto prazo)
1. `npm install`
2. Rodar unit tests: `npm test` (jest)
3. Rodar Cypress: `npx cypress open` ou `npx cypress run`
4. Relatórios em `cypress/screenshots`

