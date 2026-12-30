# Arquitetura

O projeto separa a aplicação sob teste, a suíte CodeceptJS e o material de estudo.

```text
Navegador / REST
        |
        v
   tests/*.js  ----->  I (ator)
        |                 |
        |                 +--> Playwright --> Chromium --> http://localhost:3000
        |                 +--> REST --------> /api/*
        v
   pages/*.js  (loginPage, registerPage, tasksPage, taskList)
   data/UserData.js
```

## Pastas

| Caminho | Papel |
| --- | --- |
| `app/server.js` | Servidor HTTP da app de estudo |
| `app/public/` | HTML, CSS e JS do quadro de tarefas |
| `codecept.conf.js` | Helpers, URL base, `webServer`, Page Objects e plugins |
| `tests/` | Um arquivo por módulo da trilha |
| `pages/` | Page Objects e o fragmento da lista |
| `data/UserData.js` | Data Object que cadastra e apaga usuários pela API |
| `support/user.js` | Gera credenciais únicas |
| `output/` | Screenshots, `result.json`, HTML e JUnit |
| `docs/` | Documentação do projeto e da execução |

## Fluxo de um teste

1. CodeceptJS lê `codecept.conf.js`.
2. `webServer` sobe `npm run app` se `/api/health` ainda não responder.
3. O cenário chama `I` ou um Page Object.
4. Playwright abre o Chromium na URL base.
5. REST cria e limpa dados com `userData`.
6. Falhas gravam screenshot em `output/`. O fim da execução gera HTML e JUnit.

## Isolamento

Cada cenário autenticado cadastra um usuário `aluno…` com `userData.createUser()`. As tarefas ficam presas ao login, então dois workers podem usar a mesma app em memória. No fim do teste, `_after()` apaga as contas criadas. Os cenários `@serial` de reset e do plugin `auth` rodam sozinhos no fim da execução paralela.

O login `demo` / `demo` continua válido para exploração manual.

## Configuração relevante

- URL base: `CODECEPT_URL` ou `http://localhost:$PORT`, padrão `http://localhost:3000`.
- Playwright: `url`, `browser: chromium`, `show` local, headless quando `CI` está definido.
- REST: `endpoint` na mesma origem.
- JSONResponse: `requestHelper: 'REST'`.
- Plugins: `auth`, `junitReporter`, relatório HTML do Testomat, além dos plugins comuns de screenshot e retry de passo.
- `maskSensitiveData`: oculta senhas no log.
