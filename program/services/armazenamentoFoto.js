import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

const diretorioAtual = path.dirname(fileURLToPath(import.meta.url));
export const diretorioPerfis = path.resolve(diretorioAtual, "../uploads/perfis");

const URL_UPLOADCARE = "https://upload.uploadcare.com/base/";

function erro(mensagem, statusCode) {
    return Object.assign(new Error(mensagem), { statusCode });
}

async function enviarParaUploadcare({ buffer, mimetype, nome }) {
    const cdn = process.env.UPLOADCARE_CDN_BASE?.replace(/\/+$/, "");
    if (!cdn) {
        throw erro("Configure UPLOADCARE_CDN_BASE (ex.: https://SEU_SUBDOMINIO.ucarecd.net).", 503);
    }

    const formulario = new FormData();
    formulario.append("UPLOADCARE_PUB_KEY", process.env.UPLOADCARE_PUBLIC_KEY);
    formulario.append("UPLOADCARE_STORE", "1");
    formulario.append("file", new Blob([buffer], { type: mimetype }), nome);

    let resposta;
    try {
        resposta = await fetch(URL_UPLOADCARE, {
            method: "POST",
            body: formulario,
            signal: AbortSignal.timeout(15000)
        });
    } catch {
        throw erro("Não foi possível contatar o Uploadcare.", 502);
    }

    if (!resposta.ok) {
        throw erro(`O Uploadcare recusou o envio (HTTP ${resposta.status}).`, 502);
    }

    const { file: uuid } = await resposta.json();
    if (!uuid) throw erro("Resposta inesperada do Uploadcare.", 502);

    return `${cdn}/${uuid}/`;
}

async function salvarLocalmente({ buffer, nome }) {
    await fs.mkdir(diretorioPerfis, { recursive: true });
    await fs.writeFile(path.join(diretorioPerfis, nome), buffer);

    const base = process.env.APP_BASE_URL?.replace(/\/+$/, "")
        || `http://localhost:${process.env.PORT || 3000}`;

    return `${base}/uploads/perfis/${nome}`;
}

/**
 * Envia a imagem e devolve a URL que será gravada em foto_perfil.
 * Com UPLOADCARE_PUBLIC_KEY usa o Uploadcare; sem ela, e somente com
 * PERMITIR_FOTO_LOCAL=YES, salva em disco para testes.
 */
export async function enviarFoto({ buffer, mimetype, extensao }) {
    const arquivo = { buffer, mimetype, nome: `${randomUUID()}${extensao}` };

    if (process.env.UPLOADCARE_PUBLIC_KEY) return enviarParaUploadcare(arquivo);
    if (process.env.PERMITIR_FOTO_LOCAL === "YES") return salvarLocalmente(arquivo);

    throw erro("Serviço de imagens não configurado (UPLOADCARE_PUBLIC_KEY).", 503);
}
