# Testes

A suíte tem **44 cenários** em 15 arquivos.

## Inventário por arquivo

| Arquivo | Cenários | O que cobre |
| --- | --- | --- |
| `tests/01_primeiro_cenario_test.js` | 1 | `Feature`, `Scenario`, `I.amOnPage`, `I.see` |
| `tests/02_acoes_locators_test.js` | 1 | labels com contexto, `{ role, name }`, `fillField`, `selectOption`, `checkOption` |
| `tests/03_assercoes_negativos_test.js` | 3 | login vazio, senha inválida, tarefa sem título |
| `tests/04_debug_test.js` | 1 | fluxo curto para `--debug` e `pause()` |
| `tests/05_page_objects_test.js` | 1 | `loginPage` e `tasksPage` |
| `tests/06_hooks_dados_test.js` | 2 | `Before`, `After`, `@smoke`, `secret()` |
| `tests/07_api_ui_test.js` | 2 | REST para criar/listar e UI para conferir |
| `tests/08_login_completo_test.js` | 7 | demo, campos parciais, inexistente, trim, reload, sem sessão |
| `tests/09_cadastro_test.js` | 5 | cadastro válido, vazio, senhas diferentes, duplicado, demo |
| `tests/10_sessao_test.js` | 3 | logout + API, token inválido, isolamento entre usuários |
| `tests/11_tarefas_completo_test.js` | 5 | prioridades, lista, reabrir, espaços, estado vazio |
| `tests/12_api_test.js` | 6 | health, login, cadastro, CRUD, exclusão de usuário e reset `@serial` |
| `tests/13_data_driven_test.js` | 5 | `Data().Scenario` com tabela de logins inválidos |
| `tests/14_locators_avancados_test.js` | 1 | `within`, `locate`, `seeCookie`, `seeNumberOfElements`, `grabTextFrom`, `waitForText` |
| `tests/15_auth_plugin_test.js` | 1 | plugin `auth` com `loginAs('demo')` `@serial` |

Tags `@smoke`: módulo 1, módulo 6, login `demo` e cadastro válido.

## Cobertura por módulo da app

### Login
Coberto: página inicial, login feliz, `demo`/`demo`, vazio, só usuário, só senha, senha inválida, usuário inexistente, espaços nas pontas, reload com sessão, acesso sem sessão, tabela data-driven dos negativos.

### Cadastro
Coberto: conta válida seguida de login, campos vazios, confirmação diferente, usuário já existente, tentativa de cadastrar `demo`.

### Sessão
Coberto: logout, API bloqueada depois do logout, token inválido, dois usuários no mesmo browser, cookie `quadro_session`, plugin `auth`.

### Tarefas
Coberto: criar Alta/Urgente, Baixa, Média, sem título, só espaços, várias tarefas, excluir a do meio, concluir, reabrir, excluir a última, contagem da lista.

### API
Coberto: health, login 400/401, cadastro 400/201/409, tasks sem auth, título vazio, prioridade inválida, PATCH concluir/reabrir, 404, DELETE de tarefa, DELETE de usuário, reset serial.

## Page Objects

`codecept.conf.js` registra:

- `loginPage` → `pages/Login.js`
- `registerPage` → `pages/Register.js`
- `tasksPage` → `pages/Tasks.js`
- `taskList` → `pages/TaskList.js`
- `userData` → `data/UserData.js`

Os Page Objects abrem a tela em `_before()`. Por isso o cenário precisa de `await` em cada chamada, como `await loginPage.login(...)`.

Locators de formulário usam contexto: `#login-form`, `#register-form`, `#task-form`.

## Dados

`userData.createUser()` cadastra um usuário único pelo helper REST e devolve `{ username, password }`. O `_after()` apaga as contas criadas com `DELETE /api/users/:username`. `buildUser()` só gera as credenciais, para os testes de cadastro na UI.

`secret()` mascara a senha em `fillField` e o token em `amBearerAuthenticated`. `maskSensitiveData` também oculta senhas no log.

O cenário `reset limpa usuários e tarefas` e o plugin `auth` usam `@serial`, porque o reset apaga o estado global e a sessão `demo` não deve misturar com workers.

## Relatórios

Cada execução grava:

- `output/report/testomatio-report.html`
- `output/report.xml` (JUnit)

## Comandos

```bash
npm test
npm run test:smoke
npm run test:headless
npm run test:debug
npm run test:workers
npm run test:ci
```

Headless nesta versão: `-p browser:hide`. O `webServer` sobe a app se `http://localhost:3000/api/health` ainda não responder.
