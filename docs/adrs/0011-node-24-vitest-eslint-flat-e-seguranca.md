# ADR 0011: Node 24, Vitest, ESLint flat, esbuild e endurecimento de segurança

**Data:** 2026-12-31

## Contexto

Em março de 2026 várias boas práticas ficaram pela metade: Jest com Babel e ts-jest, ESLint 8 (airbnb-base e standard, sem suporte ao ESLint 9+), aliases diferentes entre `tsconfig` e Babel (o build de produção resolvia `@/domain/contexts/...` para o caminho errado), CI sem pnpm e com actions aposentadas, `/docs` comentado e uma série de falhas de segurança (hash de senha fraco, rate limit desligado, CORS que não casava com o front publicado).

## Decisão

- **Node 24** em `engines`, Docker e CI; `packageManager` fixa o pnpm.
- **Vitest** no lugar do Jest (supera o ADR de testes com Jest): `vitest.config.ts` com `vite-tsconfig-paths`, arquivos em série porque os testes de rota usam o mesmo Mongo.
- **ESLint 10 com flat config** (`eslint.config.mjs`): typescript-eslint, sonarjs, import-x (com `no-cycle`), promise e prettier. Airbnb e standard saem por não suportarem ESLint 9+.
- **TypeScript 6.0**, a maior versão aceita pelo typescript-eslint; a 7 entra quando o ecossistema aceitar.
- **Build com esbuild** (substitui Babel): lê os aliases direto do `tsconfig`, que vira a fonte única deles. Desenvolvimento com `tsx watch`, que usa o mesmo motor.
- **Bibliotecas trocadas por opções nativas ou melhores:** `dotenv` → `process.loadEnvFile` do Node; `cross-env` sai; `streamifier` → `stream.end(buffer)`; `jsonwebtoken` → `jose`; `express-mongo-sanitize` (incompatível com Express 5) → middleware próprio; `commitizen` sai (o commitlint continua).
- **Express 5, zod 4, Mongoose 9, multer 2, helmet 9** e demais dependências na última versão, com `pnpm.overrides` para vulnerabilidades transitivas.
- **Segurança:** senha em `scrypt` (parâmetros OWASP) com verificação em tempo constante e regravação automática dos hashes PBKDF2 antigos no login; resposta única de login inválido (401); rate limit global e específico para `/auth` e `/code`; CORS configurável por `CORS_ORIGINS`; variáveis de ambiente validadas com zod no boot; consumo atômico do código de convite; rotas de escrita de agentes, mapas, tags e categorias exigem autenticação.
- **Contrato de erro único:** toda resposta de erro é `{ error: CODIGO, message: texto }`, com status HTTP coerente (401, 403, 404, 409, 415, 422, 429, 500).

- **Sem SonarQube Cloud nem Codacy:** análise estática local pelo ESLint (`eslint-plugin-sonarjs`) e limite mínimo de cobertura no Vitest.
- **Cadeia de suprimentos:** dependências com versão exata, `minimumReleaseAge` de 3 dias no `pnpm-workspace.yaml` e actions do GitHub presas pelo SHA do commit.

## Consequências

- Um único lugar para aliases, menos dependências e auditoria do pnpm zerada.
- Clientes que liam erros no formato antigo (`{ message }` ou status 409 para tudo) precisam ler `error`.
- Hashes antigos continuam válidos e migram sozinhos; o seed local usa a senha `developer`.
