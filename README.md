# Trabalho_Final_Web-II
Trabalho Final Web

## Autenticacao e Controle de Privilegios (JWT)
A API utiliza JSON Web Tokens (JWT) para autenticar administradores e proteger rotas administrativas.
- Variavel de ambiente: JWT_SECRET no arquivo .env
- Login: POST /api/auth/login com nome e senha de administrador
- Rotas protegidas (/api/administradores): enviar cabecalho Authorization: Bearer <token>
