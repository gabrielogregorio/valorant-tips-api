# Instruções para agentes (e para quem programa aqui)

API do Valorant Tips: Node 24, Express 5, MongoDB (Mongoose 9), zod 4, TypeScript 6, Clean Architecture. Testes com Vitest + supertest contra Mongo real. Build com esbuild; desenvolvimento com tsx.

Estas regras são o padrão do projeto. Valem para código novo; código antigo é ajustado quando a mudança já estava no escopo, nunca de forma oportunista.

## Skills

Verifique se as skills abaixo existem. Se faltar alguma, avise e pare. Use só as que ajudam na tarefa.

- nodejs-backend-patterns
- api-security-best-practices
- clean-code
- typescript-pro
- javascript-testing-patterns
- docker-expert
- documentation
- commit

## Antes de começar

- Gerenciador: **pnpm**. Scripts ficam no `package.json`, não espalhados em outros arquivos.
- Antes de usar uma API de biblioteca, confira a versão no `package.json` (Express 5, zod 4 e Mongoose 9 mudaram APIs).
- Contexto, quando precisar: `package.json`, `docs/adrs/`, `tsconfig.json`, `eslint.config.mjs`, `vitest.config.ts`.
- **Proibido ler:** lockfiles, logs, `node_modules/`, `dist/`, `coverage/`. Se a tarefa exigir ler mais de 20 arquivos, peça confirmação.

## Rodar localmente

- `make dev` sobe API + Mongo no Docker (reconstrói a imagem e renova o `node_modules` do container). O seed (`database/dev/seed-dev-only.js`) é só para o Mongo local: roda quando o volume é criado e cria o usuário `developer` / `developer`. Nada em `database/dev/` vai para produção.
- `make test` roda os testes no Docker. Fora do Docker: um Mongo acessível em `MONGO_URI` e `pnpm test`.
- Documentação interativa em `/docs`; o JSON do OpenAPI em `/docs/openapi.json`.

## Variáveis de ambiente

- Só em `src/infrastructure/api/config/envs.ts`, validadas com zod no boot. O lint recusa `process.env` fora dele.
- Variável nova: entra no schema de `envs.ts`, no `.env.example`, no `.env.dev`, no `.env.test` e no `env` do job de testes em `.github/workflows/ci.yml`, se o teste precisar dela.
- Faltou variável obrigatória, a API não sobe. Não troque isso por valor padrão silencioso para segredo.

## Dependências e cadeia de suprimentos

- **Versão exata** no `package.json`, sem `^` nem `~` (o `savePrefix: ''` do `pnpm-workspace.yaml` já grava assim). O `pnpm-lock.yaml` guarda o hash de integridade de cada pacote; CI e Docker instalam com `--frozen-lockfile`.
- **Prazo mínimo de 3 dias** (`minimumReleaseAge: 4320` no `pnpm-workspace.yaml`): o pnpm recusa versão publicada há menos tempo. Pacote comprometido costuma ser retirado nesse intervalo. Para atualizar, use a versão mais nova que já tem 3 dias. Exceção (correção de segurança urgente) entra em `minimumReleaseAgeExclude`, com o motivo no PR.
- **Actions do GitHub presas pelo SHA completo do commit**, com a versão em comentário: `uses: actions/checkout@<sha> # v7.0.1`. Nunca `@v7` nem `@main`. Ao atualizar, resolva o SHA da tag nova (`git ls-remote https://github.com/<dono>/<action> refs/tags/<tag>`).
- **Imagens Docker presas pelo digest**: `FROM node:24-slim@sha256:...`. Ao atualizar, pegue o digest novo com `docker buildx imagetools inspect <imagem:tag>`.
- Vulnerabilidade em dependência transitiva se resolve com `pnpm.overrides` apontando para a versão corrigida exata, e `pnpm audit` precisa sair limpo.
- Qualidade é local: ESLint (com `eslint-plugin-sonarjs`), Prettier, `tsc` e limite mínimo de cobertura no `vitest.config.ts`. Não há serviço externo de análise. Quando a cobertura subir, suba o limite junto.

## Arquitetura

- `domain`: entidades, value objects, interfaces de repositório e de serviço. Não importa `application` nem `infrastructure` (exceção: as factories de validador, que só importam o validador zod).
- `application`: casos de uso e DTOs. Não importa `infrastructure`; segredo e configuração chegam pelo construtor (ver `LoginUseCase` recebendo o segredo do JWT).
- `infrastructure`: Express (rotas, controllers, middlewares), Mongoose (repositórios), serviços concretos (token, hash, storage) e o container de dependências.
- Import entre camadas que crie ciclo é erro de lint (`import-x/no-cycle`). Import usado só como tipo é `import type`.
- Aliases só no `tsconfig.json`: `@/domain`, `@/application`, `@/infrastructure`, `@/api`, `@/shared`, `@/utils`.
- Proibido arquivo que só reexporta (`export … from`): quem consome importa do arquivo dono.

## Contrato HTTP

- Toda rota que recebe dados valida com zod via `useValidation`, e o mesmo schema alimenta o `/docs` (arquivo `*Router.docs.ts` ao lado da rota).
- Em `multipart/form-data`, lista chega como texto JSON: use `jsonField(...)` (`routes/multipartJson.schema.ts`). JSON inválido vira 400, nunca 500.
- Sucesso: `HttpResponse.ok/created/noContent` (`{ data, meta }`). Rotas antigas que respondem o objeto puro migram quando forem tocadas.
- **Erro é sempre `{ error: CODIGO, message: texto }`**, montado pelo handler central (`useHandleErrors`). Lance `AppError` (regra de aplicação, com status em `appErrorStatus`), `DomainError` (`NotFound` vira 404, o resto 400) ou `ApiError` (autenticação, payload). Não responda erro direto do controller.
- Rota de escrita exige `userAuth`. Rota nova de exclusão confere se quem pede é o dono do recurso.
- Resposta não vaza dado interno: senha, hash, stack ou mensagem crua do banco nunca saem da API.

## Segurança

- Senha: `scrypt` com comparação em tempo constante (`PasswordHasher`). Hash antigo é regravado no login.
- Login responde igual para usuário inexistente e senha errada (401 `INVALID_CREDENTIALS`).
- Segredos comparados com `crypto.timingSafeEqual`, nunca `===`.
- Operação de "verificar e marcar" (código de convite) é atômica no banco (`findOneAndUpdate` com a condição no filtro).
- Rate limit global e específico em `/auth` e `/code`; só tentativa que falha conta no login.

## Regras de código

O lint (`pnpm lint`) trava a maior parte destas.

- `if`, `for` e `else` sempre com chaves; bloco com mais de uma instrução em várias linhas.
- Linha em branco depois de um bloco `{ }` e antes do `return`, separando os grupos lógicos.
- Early return em vez de `else` depois de `return`. No máximo 3 níveis de aninhamento; passou disso, extraia uma função com nome.
- **Nada de número mágico inline.** Constante com nome e unidade (`TOKEN_DURATION_IN_HOURS`, `ONE_MINUTE_IN_MS`). Regra de negócio (limiar, faixa) vira função testável.
- Nomes descritivos em callbacks e laços (`posts.map((post) => …)`); parâmetro sem uso começa com `_`.
- Sem `any`, sem `!` (non-null assertion), sem `@ts-ignore`. Prefira `unknown` + checagem, genéricos ou união.
- Booleano vindo de fora (body, banco antigo): `=== true` quando a intenção é positiva; nunca `!== false` ou "truthy solto".
- Interfaces terminam em `Interface`, enums em `Enum`, membros privados começam com `_` (regra de nomes do lint).
- Log pelo `Log` (`infrastructure/api/logs`), nunca `console`.
- Nunca use o travessão longo (U+2014) em código ou docs: use hífen (-).

### Comentários

- Antes de comentar, tente deixar óbvio no código: nome melhor, função extraída, early return. Nome bom mata o comentário.
- O comentário descreve o código final, nunca o caminho até ele. Histórico vai no commit, no PR ou num ADR.
- Fica só o que explica comportamento não óbvio, contrato com o front, workaround ou restrição de segurança.

## Testes

- Testes de caso de uso ficam ao lado do caso de uso (`*.spec.ts`); testes de rota em `infrastructure/api/routes/*.test.ts`, com o helper `src/test/utils.ts`.
- **Que bateria rodar:** lint/formatação/comentário → `pnpm lint`; lógica de caso de uso → lint + o spec do caso de uso; rota, contrato ou repositório → lint + os testes de rota afetados.
- Asserte o valor do comportamento (status e corpo exatos), não a existência. Pense no mutante: inverter um `if` precisa quebrar algum teste.
- Cubra o caminho de erro (401, 404, 409, 422) e o efeito negado (o registro que não pode ter sido criado ou apagado).
- Sem número mágico em teste: importe a constante real.
- Um cenário por teste, com nome que descreve o cenário. Variações com `it.each`.
- Teste com data e janela relativa congela o relógio (`vi.useFakeTimers()` + `vi.setSystemTime(...)`), ou a função recebe `now`.
- Os mocks são restaurados entre testes (`restoreMocks`): mock vai dentro do teste ou do `beforeEach`.
- Ao criar um teste, devolva o comando para validar localmente.

## Git

- Nada de rebase, reset ou push forçado. Não faça push na `main`. Em conflito, peça ajuda.
- Commits seguem Conventional Commits (o commitlint valida). O pre-commit roda formatação e lint; teste, auditoria e build ficam no CI.
- Ordem de apagar arquivo ou trabalho não commitado: avise antes.
