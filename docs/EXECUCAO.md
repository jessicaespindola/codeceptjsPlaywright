# Execução e tempos

Rodada feita em **30/12/2026**, depois das melhorias alinhadas à documentação do CodeceptJS.

## Ambiente

| Item | Valor |
| --- | --- |
| Sistema | Windows 10 |
| `node --version` | v22.14.0 |
| Node usado pelo npm nesta sessão | v24.21.0 |
| npm | 10.9.2 |
| CodeceptJS | 4.2.12 |
| Browser | Chromium headless (`-p browser:hide`) |
| URL | `http://localhost:3000` |
| App | `webServer` reutilizou a instância já saudável em `/api/health` |

O tempo de parede inclui a partida do npm/npx e a geração do relatório HTML. O tempo do CodeceptJS é o que o runner imprime no fim da suíte.

## Resultado

A suíte atual tem **44 cenários**. Todos passaram.

| Etapa | Comando | Resultado | Parede | Runner |
| --- | --- | --- | --- | --- |
| Suíte sequencial | `npx codeceptjs run --steps -p browser:hide` | 44 passaram | 121,2 s | 2 min |
| Workers | `npm run test:workers` | 44 passaram | 96,4 s | 1 min |

Workers: worker 1 fechou 21 testes em 1 min; worker 2 fechou 21 testes em 1 min; worker 3 rodou os 2 cenários `@serial` em 3 s.

## Comparação com a rodada anterior

A rodada anterior tinha 36 cenários, sem relatório HTML, sem `_before` nos Page Objects e sem os módulos 13–15.

| Rodada | Cenários | Sequencial (parede) | Workers (parede) |
| --- | --- | --- | --- |
| Antes das melhorias | 36 | 79,8 s | 70,9 s |
| Depois das melhorias | 44 | 121,2 s | 96,4 s |

O tempo total subiu porque a suíte ganhou 8 cenários, os Page Objects passaram a abrir a tela em `_before()` e cada execução gera HTML + JUnit. A execução com workers continua mais curta que a sequencial.

A primeira bateria documentada, com 11 cenários, está preservada em [`docs/execucao-tempos.json`](execucao-tempos.json) apenas como histórico daquela rodada inicial. Os números desta página são os da suíte atual.

## Observações

- `webServer` evita subir a app à mão quando a porta 3000 está livre.
- `--verbose` continua falhando neste Windows se `wmic` não existir; use `--debug`.
- Relatórios: `output/report/testomatio-report.html` e `output/report.xml`.
