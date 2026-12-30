# Projeto de estudos CodeceptJS

Trilha prática de **CodeceptJS 4.x** com **Playwright**, em JavaScript (ES modules). Os testes exercitam uma app local com cadastro, login, sessão e quadro de tarefas.

Documentação completa:

- [Arquitetura](docs/ARQUITETURA.md)
- [Aplicação local](docs/APP.md)
- [API](docs/API.md)
- [Testes](docs/TESTES.md)
- [Execução e tempos](docs/EXECUCAO.md)

## Pré-requisitos

- Node.js 22.12 ou superior
- npm

## Setup

```bash
npm install
npx playwright install chromium
```

Para explorar na mão, suba a app:

```bash
npm run app
```

A aplicação fica em [http://localhost:3000](http://localhost:3000). Use `demo` / `demo` ou crie uma conta. Os testes cadastram um usuário único por cenário, para a suíte e os workers não misturarem tarefas.

A suíte pode subir a app sozinha com `webServer`. Se a porta 3000 já estiver saudável, ela reutiliza o processo:

```bash
npm test
```

## Scripts

| Comando | Uso |
| --- | --- |
| `npm run app` | Sobe o quadro de tarefas |
| `npm test` | Roda todos os testes e imprime cada passo |
| `npm run test:debug` | Passos + saída de debug |
| `npm run test:verbose` | Inclui a cadeia de promises. Neste Windows o `--verbose` falha se `wmic` não existir; use `--debug` |
| `npm run test:headless` | Browser oculto (`-p browser:hide`) |
| `npm run test:smoke` | Só cenários com `@smoke` |
| `npm run test:workers` | Dois workers em paralelo, um arquivo por worker |
| `npm run test:ci` | Headless, pensado para CI (`CI=1` também oculta o browser) |

## Como o CodeceptJS se organiza aqui

Os testes falam com o ator `I`. O helper **Playwright** abre o Chromium. O helper **REST** prepara dados pela API. **Page Objects** em `pages/` guardam locators e fluxos. Cada arquivo em `tests/` corresponde a um módulo da trilha.

```text
tests  ->  I  ->  Playwright  ->  http://localhost:3000
              ->  REST
pages  ->  I
```

Cada cenário autenticado cadastra o próprio usuário com o Data Object `userData`. As tarefas ficam isoladas por login, então um teste não vê o quadro de outro. No fim do cenário, `_after()` apaga as contas criadas. `POST /api/reset` limpa contas, sessões e tarefas; o cenário correspondente usa `@serial`.

## Trilha

Estude na ordem. Em cada módulo, leia o arquivo, rode o comando e só avance quando o critério estiver claro.

### 1. Primeiro cenário

- Arquivo: [`tests/01_primeiro_cenario_test.js`](tests/01_primeiro_cenario_test.js)
- Objetivo: `Feature`, `Scenario`, `I.amOnPage`, `I.see`
- Comando: `npx codeceptjs run tests/01_primeiro_cenario_test.js --steps`
- Entendi isto quando: consigo explicar o que é o ator `I` e por que a URL `/` usa a base `http://localhost:3000`

### 2. Ações e locators

- Arquivo: [`tests/02_acoes_locators_test.js`](tests/02_acoes_locators_test.js)
- Objetivo: `fillField`, `click`, `selectOption`, `checkOption`; labels, texto e `{ role, name }`
- Comando: `npx codeceptjs run tests/02_acoes_locators_test.js --steps`
- Entendi isto quando: consigo localizar um campo pelo label visível sem CSS

### 3. Asserções e fluxos negativos

- Arquivo: [`tests/03_assercoes_negativos_test.js`](tests/03_assercoes_negativos_test.js)
- Objetivo: `see`, `dontSee`, `seeInField`, `seeElement`; login inválido e formulário vazio
- Comando: `npx codeceptjs run tests/03_assercoes_negativos_test.js --steps`
- Entendi isto quando: um cenário negativo falha se a mensagem de erro sumir da tela

### 4. Debug

- Arquivo: [`tests/04_debug_test.js`](tests/04_debug_test.js)
- Objetivo: `--steps`, `--debug`, `--verbose`, `pause()` e screenshot em `output/`
- Comando: `npx codeceptjs run tests/04_debug_test.js --debug`
- Prática: descomente `pause()` no cenário, rode de novo e digite comandos `I.*` no shell interativo
- Entendi isto quando: sei pausar um teste, inspecionar a página e achar o screenshot de uma falha

Para gerar um screenshot de propósito, troque um `I.see(...)` por um texto inexistente, rode o teste e abra `output/`.

### 5. Page Objects

- Arquivos: [`pages/Login.js`](pages/Login.js), [`pages/Tasks.js`](pages/Tasks.js), [`tests/05_page_objects_test.js`](tests/05_page_objects_test.js)
- Objetivo: classes injetadas pelo nome em `include` (`loginPage`, `tasksPage`)
- Comando: `npx codeceptjs run tests/05_page_objects_test.js --steps`
- Gerar outro Page Object: `npx codeceptjs gpo`
- Entendi isto quando: o cenário lê como intenção de negócio, sem repetir locators

### 6. Hooks, tags e dados

- Arquivo: [`tests/06_hooks_dados_test.js`](tests/06_hooks_dados_test.js)
- Objetivo: `Before` / `After`, `@smoke`, `secret()` na senha
- Comando: `npm run test:smoke`
- Entendi isto quando: a senha aparece mascarada no log e `--grep @smoke` ignora os demais cenários

### 7. API + UI

- Arquivo: [`tests/07_api_ui_test.js`](tests/07_api_ui_test.js)
- Objetivo: criar ou listar dados com REST e validar o resultado na tela
- Comando: `npx codeceptjs run tests/07_api_ui_test.js --steps`
- Entendi isto quando: um dado criado por `I.sendPostRequest` aparece no quadro depois do login
- Nota: no corpo REST a senha vai em texto. Use `secret()` em `fillField` e em `amBearerAuthenticated`, onde o valor é convertido para string antes do envio

### 8. Suíte

- Objetivo: suíte completa, headless, workers e CI
- Comandos:
  - `npm test`
  - `npm run test:headless`
  - `npm run test:workers`
  - `npm run test:ci`
- Entendi isto quando: a suíte passa com `-p browser:hide` e `setHeadlessWhen(process.env.CI)` oculta o browser quando `CI` está definido

`test:workers` distribui por suíte (`--by suite`). Como cada cenário usa um usuário próprio, os workers podem rodar juntos na mesma app em memória.

### 9. Data driven, locators avançados e auth

- Arquivos: [`tests/13_data_driven_test.js`](tests/13_data_driven_test.js), [`tests/14_locators_avancados_test.js`](tests/14_locators_avancados_test.js), [`tests/15_auth_plugin_test.js`](tests/15_auth_plugin_test.js)
- Objetivo: `Data().Scenario`, `locate()`, `within()`, `grabTextFrom`, `seeCookie` e o plugin `auth`
- Comando: `npx codeceptjs run tests/14_locators_avancados_test.js --steps`
- Entendi isto quando: um Page Object com `_before()` é chamado com `await`, e o login `demo` pode ser reutilizado com `loginAs('demo')`

## Última execução

Rodada de 30/12/2026, Chromium headless. A suíte completa tem 44 cenários. Tempos em [`docs/EXECUCAO.md`](docs/EXECUCAO.md).

| Etapa | Resultado | Tempo de parede | Runner |
| --- | --- | --- | --- |
| Suíte sequencial | 44 passaram | 121,2 s | 2 min |
| Workers | 44 passaram | 96,4 s | 1 min |

## Configuração

O arquivo [`codecept.conf.js`](codecept.conf.js) aponta o Playwright para a URL base, sobe a app com `webServer`, registra os Page Objects e o Data Object, e liga REST + JSONResponse. Screenshots de falha vão para `output/`. O relatório HTML fica em `output/report/testomatio-report.html`.

## Fora deste ciclo

TypeScript, Gherkin, Appium, WebDriver, healing por IA e MCP ficam para depois que esta trilha estiver estável.
