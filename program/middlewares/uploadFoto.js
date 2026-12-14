import multer from "multer";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const diretorioAtual = path.dirname(fileURLToPath(import.meta.url));

// Diretório interno com imagens para teste.
export const diretorioTeste = path.resolve(diretorioAtual, "../uploads/teste");

const TAMANHO_MAXIMO = 5 * 1024 * 1024;
const MENSAGEM_FORMATO = "Formato inválido. Envie uma imagem JPEG, PNG ou WEBP.";

const receberMultipart = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: TAMANHO_MAXIMO, files: 1 }
}).single("foto");

function erro(mensagem, statusCode) {
    return Object.assign(new Error(mensagem), { statusCode });
}

// Identifica o tipo pelo conteúdo: nome e mimetype enviados pelo cliente não são confiáveis.
function detectarImagem(buffer) {
    if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
        return { mimetype: "image/jpeg", extensao: ".jpg" };
    }
    if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
        return { mimetype: "image/png", extensao: ".png" };
    }
    if (buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") {
        return { mimetype: "image/webp", extensao: ".webp" };
    }
    return null;
}

async function lerImagemDeTeste(nome) {
    if (process.env.PERMITIR_FOTO_LOCAL !== "YES") {
        throw erro("Envio por arquivo_local está desativado.", 403);
    }

    // Aceita apenas o nome do arquivo, sem caminhos (evita ler arquivos fora da pasta).
    if (typeof nome !== "string" || path.basename(nome) !== nome || nome.includes("\\")) {
        throw erro("arquivo_local deve ser somente o nome de um arquivo.", 400);
    }

    try {
        const caminho = path.join(diretorioTeste, nome);
        const info = await fs.lstat(caminho);
        if (!info.isFile()) throw erro("Arquivo de teste não encontrado.", 404);
        if (info.size > TAMANHO_MAXIMO) throw erro("A imagem excede 5 MB.", 413);
        return await fs.readFile(caminho);
    } catch (error) {
        if (error.code === "ENOENT") throw erro("Arquivo de teste não encontrado.", 404);
        throw error;
    }
}

/**
 * Aceita a imagem de duas formas e a disponibiliza em req.foto:
 *  - multipart/form-data, campo "foto";
 *  - JSON { "arquivo_local": "exemplo.png" }, lido de program/uploads/teste (só para testes).
 */
export default function uploadFoto(req, res, next) {
    receberMultipart(req, res, async (falha) => {
        try {
            if (falha) {
                const grande = falha.code === "LIMIT_FILE_SIZE";
                throw erro(grande ? "A imagem excede 5 MB." : "Upload inválido. Use o campo 'foto'.", grande ? 413 : 400);
            }

            let buffer = req.file?.buffer;
            if (!buffer && req.body?.arquivo_local !== undefined) {
                buffer = await lerImagemDeTeste(req.body.arquivo_local);
            }
            if (!buffer) throw erro("Nenhuma imagem enviada.", 400);

            const tipo = detectarImagem(buffer);
            if (!tipo) throw erro(MENSAGEM_FORMATO, 415);

            req.foto = { buffer, ...tipo };
            return next();
        } catch (error) {
            return next(error);
        }
    });
}
