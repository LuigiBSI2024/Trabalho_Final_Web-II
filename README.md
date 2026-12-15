# Trabalho_Final_Web-II

Trabalho Final de Web II: API REST (back-end) para gestão de uma barbearia, com clientes, funcionários, serviços, agendas e administradores.

**Tecnologias:** Node.js 24, Express 5, Prisma 7, PostgreSQL, Zod, JWT, Multer, Uploadcare, Vitest, Supertest e Vercel.

## Atendimento aos requisitos

Requisitos da Proposta do Trabalho Final, também registrados em [`Requisitos_barbearia.txt`](Requisitos_barbearia.txt).

Legenda: ✅ atendido · ⚠️ atendido em parte · ❌ pendente

### 1. Funcionário

| Requisito | Situação | Como foi alcançado |
|---|---|---|
| 1.1 Não criar agendas com o mesmo funcionário no mesmo horário | ✅ | `agendaService.js` procura outra agenda do funcionário com o mesmo `data_horario` (precisão de minutos) e responde `409`. A duração do serviço não é considerada. |
| 1.2 Funcionário vinculado a pelo menos um serviço | ✅ | Relação N:N entre `Funcionario` e `Servico`; o schema Zod e o service recusam a lista `servicos` vazia. |
| 1.3 "Bater ponto" | ⚠️ | Campos `horario_iniciado` e `horario_finalizado`, informados no cadastro e alterados por `PATCH` (admin). Não há rota própria para registrar o ponto. |
| 1.4 Especialidade obrigatória | ✅ | Validação Zod: texto não vazio. |

### 2. Agenda

| Requisito | Situação | Como foi alcançado |
|---|---|---|
| 2.1 Agenda como item central do trabalho diário | ✅ | Model `Agenda`, ligado a cliente, funcionário e serviços, com criação, consulta, alteração e exclusão. |
| 2.2 Status como enum, com atraso e cancelamento automáticos | ⚠️ | Enum `StatusAgenda` (`Em_Trabalho`, `Cancelada`, `Concluida`, `Atrasada`). A mudança automática para `Atrasada` ou `Cancelada` ainda não existe. |
| 2.3 Campo de descrição | ✅ | `descricao` opcional, com até 1000 caracteres. |
| 2.4 Valor total = serviço + produtos | ⚠️ | A API soma os valores enviados em `valor_total` (ex.: `{"corte": 50, "creme": 25.5}`). Os preços não são lidos do cadastro de serviços. |

### 3. Serviço

| Requisito | Situação | Como foi alcançado |
|---|---|---|
| 3.1 Desconto opcional ou aplicado ao serviço | ⚠️ | `desconto` aceita nulo e é gravado no serviço. Ele não é descontado automaticamente do `valor_total` das agendas. |
| 3.2 Nome único e em minúsculas | ✅ | O nome é convertido para minúsculas e, se já existir, a API responde `409`. |
| 3.3 Limpeza do nome | ✅ | Recusa nulo e vazio, aplica `trim()`, remove acentos e símbolos e reduz espaços repetidos a um só (`" Hidratação! "` vira `"hidratacao"`). |
| 3.4 Pesquisa parcial | ⚠️ | `GET /api/servicos?nome=cor` encontra `corte`. A busca por letras não consecutivas (`crt`) ainda não funciona. |

### 4. Geral

| Requisito | Situação | Como foi alcançado |
|---|---|---|
| 4.1 Pesquisa parcial em qualquer cenário | ⚠️ | Funciona em serviços (`nome`), funcionários (`nome`, `especialidade`) e administradores (`nome`). Em clientes e agendas, os filtros da URL ainda são ignorados. |
| 4.2 Somente o administrador vê todas as agendas | ❌ | `GET /api/agendas` ainda é público. |

## Autenticação e permissões (JWT)

- Login: `POST /api/auth/login` com `nome` e `senha` de um administrador. O token vale por 2 horas.
- Envie o cabeçalho `Authorization: Bearer <token>`.
- Todo `PATCH`, `PUT` e `DELETE`, em qualquer recurso, exige token de ADMIN.
- Consultar administradores (`GET`) também exige token.
- `POST /api/administradores` só é público enquanto não existir nenhum administrador. Crie o primeiro logo após publicar a API.
- As senhas são gravadas como hash (`scrypt` com salt) e não são devolvidas nas respostas.

## Rotas

| Recurso | Rotas |
|---|---|
| Autenticação | `POST /api/auth/login` |
| Administradores | `POST`, `GET`, `GET /:id`, `PATCH /:id`, `DELETE /:id`, `PATCH /:id/foto` em `/api/administradores` |
| Clientes | `POST`, `GET`, `PATCH /:id`, `DELETE /:id`, `PATCH /:id/foto` em `/api/clientes` |
| Funcionários | `POST`, `GET`, `GET /:id`, `PATCH /:id`, `DELETE /:id` em `/api/funcionarios` |
| Serviços | `POST`, `GET`, `GET /:id`, `PATCH /:id`, `DELETE /:id` em `/api/servicos` |
| Agendas | `POST`, `GET`, `PATCH /:id`, `DELETE /:id` em `/api/agendas` |

## Foto de perfil

`PATCH /api/clientes/:id/foto` e `PATCH /api/administradores/:id/foto` exigem token de ADMIN. A URL resultante é gravada em `foto_perfil`. Envie a imagem de uma destas formas:

- `multipart/form-data`, no campo `foto`;
- JSON `{"arquivo_local": "exemplo.png"}`, lido de `program/uploads/teste/` (exige `PERMITIR_FOTO_LOCAL="YES"`).

São aceitos JPEG, PNG e WEBP de até 5 MB (na Vercel, a requisição é limitada a 4,5 MB). Com `UPLOADCARE_PUBLIC_KEY` e `UPLOADCARE_CDN_BASE`, a imagem vai para o Uploadcare. Sem a chave e com `PERMITIR_FOTO_LOCAL="YES"`, fica em `program/uploads/perfis/`.

## Instalação e execução

1. Copie `.env.example` para `secrets.env` e preencha os valores. Acrescente `TESTING="NO"`.
2. `npm install` (também gera o Prisma Client).
3. `npx prisma migrate deploy --config prisma7.config.ts`
4. `node program/configuration/server.js` (porta 3000 por padrão).

## Testes

Os testes **apagam os dados** do banco. Use um banco exclusivo para eles.

1. Crie o arquivo `tests.env` com `DATABASE_URL` do banco de testes.
2. Aplique as migrations nesse banco, definindo `DATABASE_URL` no terminal antes de rodar `npx prisma migrate deploy --config prisma7.config.ts`.
3. Execute `npx vitest run`.

| Arquivo em `program/tests/` | O que verifica |
|---|---|
| `business_tests.js` | Requisitos 1 a 4 |
| `permissao_tests.js` | Autenticação e privilégio de administrador |
| `upload_tests.js` | Foto local e Uploadcare (simulado) |
| `administrador_tests.js` | Cadastro, login e gestão de administradores |

Situação atual, de 89 testes: 86 passam, 2 são falhas esperadas (3.4 e 4.2), 1 está pendente (2.2).

## Autores

Luigi Aranha \
Ray Silva \
Victor Hugo
