import { describe, expect, test, beforeEach, afterEach, afterAll, vi } from "vitest";
import request from "supertest";
import fs from "node:fs/promises";
import path from "node:path";
import app from "../app.js";
import prisma from "../configuration/prismaDatabase.js";
import { diretorioTeste } from "../middlewares/uploadFoto.js";
import { diretorioPerfis } from "../services/armazenamentoFoto.js";
import { limparBanco, criarBase, comoAdmin } from "./configuration/helpers.js";

const imagem = path.join(diretorioTeste, "exemplo.png");
const gerados = [];
let cliente, rota;

beforeEach(async () => {
    await limparBanco();
    ({ cliente } = await criarBase());
    rota = `/api/clientes/${cliente.id}/foto`;
    process.env.PERMITIR_FOTO_LOCAL = "YES";
    process.env.UPLOADCARE_PUBLIC_KEY = "";
    process.env.UPLOADCARE_CDN_BASE = "";
});
afterEach(() => vi.unstubAllGlobals());
afterAll(async () => {
    await Promise.all(gerados.map((nome) => fs.rm(path.join(diretorioPerfis, nome), { force: true })));
    await limparBanco();
});

const enviar = (corpo) => request(app).patch(rota).set(comoAdmin()).send(corpo);
const urlSalva = async () => (await prisma.cliente.findUnique({ where: { id: cliente.id } })).foto_perfil;

describe("envio local (teste)", () => {
    test("arquivo da pasta interna: grava a URL e a imagem fica acessível", async () => {
        const res = await enviar({ arquivo_local: "exemplo.png" });
        expect(res.status).toBe(200);
        expect(res.body.foto_perfil).toMatch(/^http:\/\/localhost:3000\/uploads\/perfis\/[\w-]+\.png$/);
        expect(await urlSalva()).toBe(res.body.foto_perfil);

        const caminho = new URL(res.body.foto_perfil).pathname;
        gerados.push(path.basename(caminho));
        expect((await request(app).get(caminho)).status).toBe(200);
    });

    test("multipart no campo foto, para administrador", async () => {
        const admin = await prisma.administrador.create({
            data: { nome: "chefe", nome_estabelecimento: "central", senha: "x:y" }
        });
        const res = await request(app).patch(`/api/administradores/${admin.id}/foto`)
            .set(comoAdmin()).attach("foto", imagem);
        expect(res.status).toBe(200);
        expect(res.body.senha).toBeUndefined();
        gerados.push(path.basename(res.body.foto_perfil));
    });

    test("desativado quando PERMITIR_FOTO_LOCAL não é YES", async () => {
        process.env.PERMITIR_FOTO_LOCAL = "NO";
        expect((await enviar({ arquivo_local: "exemplo.png" })).status).toBe(403);
    });

    test.each(["../../app.js", "/etc/passwd", "..\\app.js"])("bloqueia caminho %j", async (nome) => {
        expect((await enviar({ arquivo_local: nome })).status).toBe(400);
    });

    test("arquivo inexistente -> 404", async () => {
        expect((await enviar({ arquivo_local: "nao-existe.png" })).status).toBe(404);
    });
});

describe("validação", () => {
    test("sem token -> 401", async () => {
        const res = await request(app).patch(rota).send({ arquivo_local: "exemplo.png" });
        expect(res.status).toBe(401);
        expect(await urlSalva()).toBeNull();
    });

    test("conteúdo que não é imagem, mesmo com nome .png -> 415", async () => {
        const res = await request(app).patch(rota).set(comoAdmin())
            .attach("foto", Buffer.from("<script>alert(1)</script>"), "foto.png");
        expect(res.status).toBe(415);
    });

    test("acima de 5 MB -> 413", async () => {
        const res = await request(app).patch(rota).set(comoAdmin())
            .attach("foto", Buffer.alloc(5 * 1024 * 1024 + 1), "grande.png");
        expect(res.status).toBe(413);
    });

    test("sem imagem -> 400", async () => {
        expect((await enviar({})).status).toBe(400);
    });

    test("registro inexistente -> 404", async () => {
        rota = "/api/clientes/999/foto";
        expect((await enviar({ arquivo_local: "exemplo.png" })).status).toBe(404);
    });
});

describe("Uploadcare (simulado)", () => {
    beforeEach(() => {
        process.env.UPLOADCARE_PUBLIC_KEY = "chave-teste";
        process.env.UPLOADCARE_CDN_BASE = "https://exemplo.ucarecd.net/";
    });

    test("grava em foto_perfil a URL devolvida pelo serviço", async () => {
        const falso = vi.fn().mockResolvedValue(Response.json({ file: "1234-uuid" }));
        vi.stubGlobal("fetch", falso);

        const res = await enviar({ arquivo_local: "exemplo.png" });

        expect(res.status).toBe(200);
        expect(await urlSalva()).toBe("https://exemplo.ucarecd.net/1234-uuid/");
        const [url, opcoes] = falso.mock.calls[0];
        expect(url).toBe("https://upload.uploadcare.com/base/");
        expect(opcoes.body.get("UPLOADCARE_PUB_KEY")).toBe("chave-teste");
    });

    test("falha do serviço -> 502 e nada é gravado", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 403 })));
        expect((await enviar({ arquivo_local: "exemplo.png" })).status).toBe(502);
        expect(await urlSalva()).toBeNull();
    });

    test("sem domínio do CDN configurado -> 503", async () => {
        process.env.UPLOADCARE_CDN_BASE = "";
        expect((await enviar({ arquivo_local: "exemplo.png" })).status).toBe(503);
    });
});
