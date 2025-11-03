## Arquivos adicionados
- `package.json` — scripts para start e testes (Jest, Cypress).
- `src_urgency.js` — implementação exportável da regra `classifyUrgency`.
- `tests/urgency.test.js` — testes unitários (Jest) cobrindo a regra.
- `Dockerfile` — imagem para rodar a app Node.
- `docker-compose.yml` — orquestra app + PostgreSQL (serviço `db`).
- `cypress.config.js` e `cypress/e2e/e2e_spec.cy.js` — E2E básico com Cypress.
- `features/classify.feature` — especificação em Gherkin.
- `tests/test_plan.md` — plano de testes com estratégia, tipos de testes e prioridades.
- `tests/bug_report.md` — exemplo de bug encontrado manualmente.

# 🧪 Passo a passo para execução dos testes #

Via npm: npm install → npm test

Via Cypress (interativo): npm install cypress --save-dev → npx cypress open → selecione o arquivo de teste E2E

Via Cypress (headless): npx cypress run | para navegador específico: npx cypress run --browser chrome | para arquivo específico: npx cypress run --spec "cypress/e2e/urgencia.cy.js"

# Plano de teste se encontra na raíz do projeto: plano_teste.md
# Gherkin do teste se encontra na raíz do projeto: gherkin.md


## Como integrar rapidamente
1. Copie os arquivos para a raiz do seu projeto (`urgencia-app`).
2. Mova `src_urgency.js` para `src/urgency.js` (ou para `src/urgency/index.js`) e ajuste `server.js` para usar este módulo:
```js

const { classifyUrgency } = require('./src/urgency');
```


3. Instale dependências:
```bash
npm install
```

4. Rodar testes unitários:
```bash
npm test
```

5. Rodar com Docker Compose (inclui PostgreSQL):
```bash
docker compose up --build
```

# BUG
## Bug identificado (detecção via teste funcional/manual)
**ID:** BUG-001  
**Título:** Checkbox "Atendido" invisível/impossível de clicar em tickets BAIXA  
**Severidade:** Média  
**Prioridade:** Alta (impede validação E2E)  
**Status:** Corrigido (versão local)

### Descrição
No fluxo original, o toggle/checkbox de marcação de ticket como "Atendido" estava sendo renderizado com `input` invisível (tamanho 0x0) ou um `label` estilizado que tornava o `<input>` não acionável pelo Cypress. Isso fazia os testes E2E falharem na etapa de marcar ticket BAIXA como atendido.

### Passos para reproduzir
1. Criar/Processar ticket que resulte em urgência "BAIXA" (ex.: tipo "Gratuito" com texto sem palavras-chave).
2. Verificar a fila classificada em "Baixa".
3. Tentar marcar o checkbox "Atendido" do ticket.

### Resultado atual (antes da correção)
- O checkbox estava invisível (0x0), Cypress lança erro `element is not visible`.

### Resultado esperado
- Checkbox visível e clicável; ao marcar, o ticket é removido da fila classificada.

### Correção aplicada
- Tornar o `<input type="checkbox">` parte visível do DOM (criado diretamente no cartão) com rótulo "Atendido". O evento `change` remove o ticket do array `ticketsClassificados` e atualiza storage/UI.

### Observações
- Recomendado criar testes unitários e E2E que verifiquem a presença e ação do checkbox para prevenir regressão.

##
# docs/unmet-requirements.md

## Requisitos não atendidos (funcionais / não-funcionais) e justificativas

### 1) Persistência além do `localStorage` (não funcional)
**Descrição:** Persistência permanente em servidor/BD (ex.: PostgreSQL).  
**Motivo:** Escopo do exercício e infra disponível está limitado ao front-end local; implementar back-end e migrations exigiria tempo/infra adicionais e credenciais.  
**Impacto:** Multi-usuário/sincronização real-time não suportados.  
**Workaround:** Dados persistem em `localStorage` no navegador atual.

### 2) Autenticação / Autorização (não funcional)
**Descrição:** Login, perfis de usuário e permissões (ex.: somente admin pode limpar todos).  
**Motivo:** Requisito de infra/segurança e design de roles não especificado; priorizamos fluxo de triagem.
**Impacto:** Qualquer usuário que abra a página localmente pode executar ações.

### 3) Testes de performance e stress (não funcional)
**Descrição:** Testes de carga (ex.: milhares de tickets).  
**Motivo:** Ambiente local com `localStorage` e UI não ideal para testes de carga; exige ambiente server-side para validar corretamente.  
**Impacto:** Sem garantias de comportamento em escala.

### 4) Internacionalização (i18n) (funcional)
**Descrição:** Suporte multilíngue completo.  
**Motivo:** Aplicação foi implementada em PT-BR para escopo do projeto; i18n pode ser adicionado posteriormente com bibliotecas (ex.: i18next).

### 5) Endpoint `/classify` em backend (funcional)
**Descrição:** Chamada de classificação remota (mockada/ignorada).  
**Motivo:** Prioridade para lógica local e testes automatizados; endpoint não disponível no escopo atual.
**Impacto:** A classificação é realizada localmente; se houver um serviço real, integração deverá ser implementada.

---

## Recomendações para atender requisitos faltantes
- Criar minimal back-end (Node/Express) com endpoints:
  - `POST /tickets` (persistir)
  - `GET /tickets`
  - `POST /classify` (opcional — usar algoritmo do front)
- Implementar autenticação (JWT) e roles.
- Planejar testes de carga em ambiente com DB (JMeter / k6).
- Adotar i18n se necessário.



