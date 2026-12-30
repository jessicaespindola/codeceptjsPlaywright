# Aplicação local

Quadro de tarefas em memória, com login e cadastro, feito para estudar CodeceptJS.

## Como subir

```bash
npm run app
```

A app escuta `http://localhost:3000`. A porta pode ser trocada com `PORT`.

## Telas

### Login

- Campos: **Usuário** e **Senha**
- Botão: **Entrar**
- Atalho: **Criar conta**
- Erro vazio: `Informe usuário e senha`
- Erro inválido: `Usuário ou senha inválidos`

Credencial de demonstração: `demo` / `demo`. Qualquer outra conta precisa ser cadastrada.

### Cadastro

- Campos: **Novo usuário**, **Senha da conta**, **Confirmar senha**
- Botão: **Cadastrar**
- Sucesso: `Conta criada`
- Erros: campos vazios, senhas diferentes, usuário já existe

### Quadro

Depois do login a tela mostra `Olá, <usuário>` e o formulário de tarefas. **Sair** encerra a sessão.

## Arquivos

| Arquivo | Conteúdo |
| --- | --- |
| `app/server.js` | HTTP estático + API JSON + sessão em cookie |
| `app/public/index.html` | Login, cadastro e quadro na mesma página |
| `app/public/styles.css` | Layout do cartão |
| `app/public/app.js` | Fetch da API e renderização |

## Sessão

O login grava o cookie `quadro_session`. As rotas `/api/me` e `/api/tasks` exigem esse cookie ou `Authorization: Bearer <token>`.

Os dados somem quando o processo Node reinicia. `POST /api/reset` também limpa usuários cadastrados, sessões e tarefas. `DELETE /api/users/:username` remove uma conta cadastrada e o quadro dela; `demo` não pode ser apagado.
