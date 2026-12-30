# API da app de estudo

Base: `http://localhost:3000`

Autenticação: cookie `quadro_session` ou header `Authorization: Bearer <token>`.

## `GET /api/health`

Resposta `200`: `{ "ok": true }`

## `POST /api/reset`

Limpa usuários cadastrados, sessões e tarefas. O usuário `demo` continua disponível.

## `POST /api/register`

Corpo:

```json
{ "username": "aluno1", "password": "Senha1", "confirmPassword": "Senha1" }
```

| Status | Quando |
| --- | --- |
| `201` | conta criada |
| `400` | campo vazio ou senhas diferentes |
| `409` | usuário já existe, inclusive `demo` |

## `POST /api/login`

| Status | Quando |
| --- | --- |
| `200` | `demo`/`demo` ou usuário cadastrado com a senha correta |
| `400` | usuário ou senha vazios |
| `401` | credencial inválida |

O nome de usuário é comparado depois de `trim`.

## `POST /api/logout`

Apaga a sessão e o cookie.

## `GET /api/me`

`200` com `{ "username": "…" }` ou `401`.

## `GET /api/tasks`

Lista as tarefas do usuário autenticado.

## `POST /api/tasks`

- `201` com a tarefa criada
- `400` se o título estiver vazio
- `401` sem sessão

Prioridade fora de `Baixa`, `Média` e `Alta` vira `Média`.

## `PATCH /api/tasks/:id`

Corpo: `{ "done": true }` ou `{ "done": false }`.

## `DELETE /api/tasks/:id`

Remove a tarefa do usuário da sessão. `404` se o id não existir nesse quadro.

## `DELETE /api/users/:username`

Remove um usuário cadastrado, as sessões dele e as tarefas do quadro. `404` se a conta não existir ou se o nome for `demo`.
