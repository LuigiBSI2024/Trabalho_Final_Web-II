import { expect, test, beforeEach, afterAll } from "vitest";
import request from "supertest";
import app from "../app.js";
import prisma from "../configuration/prismaDatabase.js";

const rota = "/api/administradores";
const rotaLogin = "/api/auth/login";

const admin = {
    nome: "Joao Silva",
    nome_estabelecimento: "Barbearia Central",
    senha: "senha12345"
};

async function criarEAutenticarAdmin() {
    const criado = await request(app).post(rota).send(admin);
    const loginRes = await request(app)
        .post(rotaLogin)
        .send({ nome: admin.nome, senha: admin.senha });

    return {
        criado: criado.body,
        token: loginRes.body.token
    };
}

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
    const { token } = await criarEAutenticarAdmin();

    const resposta = await request(app)
        .post(rota)
        .set("Authorization", `Bearer ${token}`)
        .send(admin);

    expect(resposta.status).toBe(409);
});

test("rejeita senha com menos de 8 caracteres", async () => {
    const resposta = await request(app)
        .post(rota)
        .send({ ...admin, senha: "123" });

    expect(resposta.status).toBe(422);
});

test("realiza login de administrador e retorna token JWT", async () => {
    await request(app).post(rota).send(admin);

    const resposta = await request(app)
        .post(rotaLogin)
        .send({ nome: admin.nome, senha: admin.senha });

    expect(resposta.status).toBe(200);
    expect(resposta.body.success).toBe(true);
    expect(resposta.body.token).toBeDefined();
});

test("bloqueia acesso às rotas protegidas sem token JWT (401)", async () => {
    const resposta = await request(app).get(rota);

    expect(resposta.status).toBe(401);
});

test("4.1 - pesquisa parcial pelo nome (autenticado)", async () => {
    const { token } = await criarEAutenticarAdmin();

    const resposta = await request(app)
        .get(`${rota}?nome=joa`)
        .set("Authorization", `Bearer ${token}`);

    expect(resposta.status).toBe(200);
    expect(resposta.body).toHaveLength(1);
    expect(resposta.body[0].senha).toBeUndefined();
});

test("atualiza o nome do estabelecimento (autenticado)", async () => {
    const { criado, token } = await criarEAutenticarAdmin();

    const resposta = await request(app)
        .patch(`${rota}/${criado.id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({ nome_estabelecimento: "Barbearia Nova" });

    expect(resposta.status).toBe(200);
    expect(resposta.body.nome_estabelecimento).toBe("barbearia nova");
});

test("exclui o administrador (autenticado)", async () => {
    const { criado, token } = await criarEAutenticarAdmin();

    const resposta = await request(app)
        .delete(`${rota}/${criado.id}`)
        .set("Authorization", `Bearer ${token}`);
    expect(resposta.status).toBe(200);

    const busca = await request(app)
        .get(`${rota}/${criado.id}`)
        .set("Authorization", `Bearer ${token}`);
    expect(busca.body).toHaveLength(0);
});
