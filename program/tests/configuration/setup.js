import fs from "node:fs";
import dotenv from "dotenv";

// Os testes APAGAM dados: só rodam com um banco declarado explicitamente em tests.env.
const config = fs.existsSync("tests.env") ? dotenv.parse(fs.readFileSync("tests.env")) : {};
if (!config.DATABASE_URL) {
    throw new Error("Crie o arquivo tests.env com DATABASE_URL de um banco EXCLUSIVO para testes.");
}

process.env.DATABASE_URL = config.DATABASE_URL;
process.env.NODE_ENV = "production";
process.env.JWT_SECRET = "segredo-somente-de-testes";
// Definidas (mesmo vazias) para que secrets.env não as preencha: nenhum teste usa o serviço real.
process.env.UPLOADCARE_PUBLIC_KEY = "";
process.env.UPLOADCARE_CDN_BASE = "";
process.env.PERMITIR_FOTO_LOCAL = "NO";
process.env.APP_BASE_URL = "http://localhost:3000";
