import { describe, expect, test, beforeEach, afterAll } from "vitest";
import request from "supertest";
import app from "../app.js";
import prisma from "../configuration/prismaDatabase.js";
import { limparBanco, criarBase, novaAgenda, tokenDe, comoAdmin } from "./configuration/helpers.js";

let base, agenda, admin;

beforeEach(async () => {
    await limparBanco();
    base = await criarBase();
    agenda = (await request(app).post("/api/agendas").send(novaAgenda(base))).body;
    admin = await prisma.administrador.create({
        data: { nome: "chefe", nome_estabelecimento: "central", senha: "x:y" }
    });
});
afterAll(limparBanco);

const recursos = ["clientes", "servicos", "funcionarios", "agendas", "administradores"];
const rotas = recursos.flatMap((r) => [["patch", r], ["put", r], ["delete", r]]);

describe("PATCH, PUT e DELETE exigem ADMIN", () => {
    test.each(rotas)("%s /api/%s/1 sem token -> 401", async (metodo, recurso) => {
        expect((await request(app)[metodo](`/api/${recurso}/1`).send({})).status).toBe(401);
    });

    test.each(rotas)("%s /api/%s/1 sem papel ADMIN -> 403", async (metodo, recurso) => {
        const res = await request(app)[metodo](`/api/${recurso}/1`)
            .set("Authorization", `Bearer ${tokenDe("CLIENTE")}`).send({});
        expect(res.status).toBe(403);
    });

    test("token expirado -> 401", async () => {
        const res = await request(app).delete("/api/clientes/1")
            .set("Authorization", `Bearer ${tokenDe("ADMIN", { expiresIn: -10 })}`);
        expect(res.status).toBe(401);
    });

    test("token assinado com outro segredo -> 401", async () => {
        const { default: jwt } = await import("jsonwebtoken");
        const falso = jwt.sign({ role: "ADMIN" }, "outro-segredo");
        const res = await request(app).delete("/api/clientes/1").set("Authorization", `Bearer ${falso}`);
        expect(res.status).toBe(401);
    });

    test("requisição bloqueada não altera o banco", async () => {
        await request(app).delete(`/api/agendas/${agenda.id}`);
        expect(await prisma.agenda.count()).toBe(1);
    });
});

describe("com token de ADMIN a ação é efetivada", () => {
    test("PATCH cliente usa o ID da URL", async () => {
        const res = await request(app).patch(`/api/clientes/${base.cliente.id}`).set(comoAdmin())
            .send({ id: 999, nome: "Ana", telefone: "(38)99999-1111" });
        expect(res.status).toBe(200);
        expect(res.body).toMatchObject({ id: base.cliente.id, nome: "ana" });
    });

    test("PATCH agenda", async () => {
        const res = await request(app).patch(`/api/agendas/${agenda.id}`).set(comoAdmin())
            .send({ status: "Concluida" });
        expect(res.status).toBe(200);
        expect(res.body.status).toBe("Concluida");
    });

    test("DELETE agenda, cliente, funcionário e serviço", async () => {
        const alvos = [
            ["agendas", agenda.id], ["clientes", base.cliente.id],
            ["funcionarios", base.funcionario.id], ["servicos", base.servico.id]
        ];
        for (const [recurso, id] of alvos) {
            const res = await request(app).delete(`/api/${recurso}/${id}`).set(comoAdmin());
            expect(res.status, recurso).toBe(200);
        }
        expect(await prisma.agenda.count() + await prisma.cliente.count()
            + await prisma.funcionario.count() + await prisma.servico.count()).toBe(0);
    });
});

describe("criação de administrador", () => {
    const novo = { nome: "invasor", nome_estabelecimento: "outra", senha: "senha12345" };

    test("havendo um admin, exige token", async () => {
        expect((await request(app).post("/api/administradores").send(novo)).status).toBe(401);
        expect(await prisma.administrador.count()).toBe(1);
    });

    test("um admin pode criar outro", async () => {
        const res = await request(app).post("/api/administradores").set(comoAdmin()).send(novo);
        expect(res.status).toBe(200);
    });

    test("login com senha errada -> 401", async () => {
        const res = await request(app).post("/api/auth/login").send({ nome: "chefe", senha: "errada" });
        expect(res.status).toBe(401);
    });
});
