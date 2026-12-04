import { expect, test, beforeEach, afterAll } from "vitest";
import request from "supertest";
import app from "../app.js";
import prisma from "../configuration/prismaDatabase.js";

const rota = "/api/administradores";

const admin = {
    nome: "Joao Silva",
    nome_estabelecimento: "Barbearia Central",
    senha: "senha12345"
};

beforeEach(async () => {
    await prisma.administrador.deleteMany();
});

afterAll(async () => {
    await prisma.administrador.deleteMany();
});

test("cria administrador e não devolve a senha", async () => {
    const resposta = await request(app).post(rota).send(admin);

    expect(resposta.status).toBe(200);
    expect(resposta.body.nome).toBe("joao silva");
    expect(resposta.body.senha).toBeUndefined();
});

test("salva a senha criptografada no banco", async () => {
    await request(app).post(rota).send(admin);

    const salvo = await prisma.administrador.findFirst();

    expect(salvo.senha).not.toBe(admin.senha);
    expect(salvo.senha).toContain(":");
});

test("não permite administrador com nome repetido", async () => {
    await request(app).post(rota).send(admin);

    const resposta = await request(app).post(rota).send(admin);

    expect(resposta.status).toBe(409);
});

test("rejeita senha com menos de 8 caracteres", async () => {
    const resposta = await request(app)
        .post(rota)
        .send({ ...admin, senha: "123" });

    expect(resposta.status).toBe(422);
});

test("4.1 - pesquisa parcial pelo nome", async () => {
    await request(app).post(rota).send(admin);

    const resposta = await request(app).get(`${rota}?nome=joa`);

    expect(resposta.status).toBe(200);
    expect(resposta.body).toHaveLength(1);
    expect(resposta.body[0].senha).toBeUndefined();
});

test("atualiza o nome do estabelecimento", async () => {
    const criado = await request(app).post(rota).send(admin);

    const resposta = await request(app)
        .patch(`${rota}/${criado.body.id}`)
        .send({ nome_estabelecimento: "Barbearia Nova" });

    expect(resposta.status).toBe(200);
    expect(resposta.body.nome_estabelecimento).toBe("barbearia nova");
});

test("exclui o administrador", async () => {
    const criado = await request(app).post(rota).send(admin);

    const resposta = await request(app).delete(`${rota}/${criado.body.id}`);
    expect(resposta.status).toBe(200);

    const busca = await request(app).get(`${rota}/${criado.body.id}`);
    expect(busca.body).toHaveLength(0);
});