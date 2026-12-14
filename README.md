# Trabalho_Final_Web-II
Trabalho Final Web

## Autenticacao e Controle de Privilegios (JWT)
A API utiliza JSON Web Tokens (JWT) para autenticar administradores e proteger rotas administrativas.
- Variavel de ambiente: JWT_SECRET no arquivo .env
- Login: POST /api/auth/login com nome e senha de administrador
- Rotas protegidas (/api/administradores): enviar cabecalho Authorization: Bearer <token>


## Permissões
Todo PATCH, PUT e DELETE (em qualquer recurso) exige `Authorization: Bearer <token>` de ADMIN.
`POST /api/administradores` só é público enquanto não existir nenhum administrador.

## Foto de perfil
`PATCH /api/clientes/:id/foto` e `PATCH /api/administradores/:id/foto` (token ADMIN).
A URL resultante é gravada em `foto_perfil`. Envie de uma das formas:
- `multipart/form-data` com o campo `foto`;
- JSON `{"arquivo_local": "exemplo.png"}`, lido de `program/uploads/teste/` (exige `PERMITIR_FOTO_LOCAL="YES"`).

Aceita JPEG, PNG e WEBP até 5 MB. Com `UPLOADCARE_PUBLIC_KEY` e `UPLOADCARE_CDN_BASE` a imagem vai para o
Uploadcare; sem a chave e com `PERMITIR_FOTO_LOCAL="YES"`, fica em `program/uploads/perfis/`. Veja `.env.example`.

## Instalação e testes
1. `npm install`
2. `npx prisma generate --config prisma7.config.ts`
3. `npx prisma migrate deploy --config prisma7.config.ts` (cria a coluna `foto_perfil`)
4. Crie `tests.env` com `DATABASE_URL` de um banco **exclusivo para testes** (os dados são apagados)
   e aplique as migrations nele também, definindo `DATABASE_URL` no terminal antes do passo 3.
5. `npx vitest run`

## Autores
Luigi Aranha \
Ray Silva \
Victor Hugo
