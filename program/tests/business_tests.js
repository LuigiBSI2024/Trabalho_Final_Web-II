import { describe, expect, test, beforeEach, afterAll } from "vitest";
import request from "supertest";
import app from "../app.js";
import prisma from "../configuration/prismaDatabase.js";
import { limparBanco, criarBase, novaAgenda, comoAdmin } from "./configuration/helpers.js";

let base;

beforeEach(async () => {
    await limparBanco();
    base = await criarBase();
});
afterAll(limparBanco);

const criarAgenda = (extra) => request(app).post("/api/agendas").send(novaAgenda(base, extra));
const criarServico = (dados) => request(app).post("/api/servicos").send({ preco: 50, ...dados });
const funcionario = (extra) => ({
    nome: "Pedro", especialidade: "Barba",
    horario_iniciado: "2026-10-10T08:00:00Z", horario_finalizado: "2026-10-10T18:00:00Z",
    servicos: [base.servico.id], ...extra
});

describe("1. Funcionário", () => {
    test("1.1 - não permite duas agendas do mesmo funcionário no mesmo horário", async () => {
        expect((await criarAgenda()).status).toBe(200);
        expect((await criarAgenda()).status).toBe(409);
    });

    test("1.1 - permite o mesmo funcionário em outro horário", async () => {
        await criarAgenda();
        expect((await criarAgenda({ data_horario: "2026-10-10T11:00:00Z" })).status).toBe(200);
    });

    test("1.2 - não permite funcionário sem serviço", async () => {
        const res = await request(app).post("/api/funcionarios").send(funcionario({ servicos: [] }));
        expect(res.status).toBeGreaterThanOrEqual(400);
    });

    test("1.2 - permite funcionário com um serviço", async () => {
        const res = await request(app).post("/api/funcionarios").send(funcionario());
        expect(res.status).toBe(201);
        expect(res.body.nome).toBe("pedro");
        expect(res.body.servicos).toHaveLength(1);
    });

    test("1.3 - registra horario_iniciado e horario_finalizado (PATCH)", async () => {
        const res = await request(app)
            .patch(`/api/funcionarios/${base.funcionario.id}`).set(comoAdmin())
            .send({ horario_iniciado: "2026-10-11T09:00:00Z", horario_finalizado: "2026-10-11T17:00:00Z" });
        expect(res.status).toBe(200);
        expect(res.body.horario_iniciado).toBe("2026-10-11T09:00:00.000Z");
        expect(res.body.horario_finalizado).toBe("2026-10-11T17:00:00.000Z");
    });

    test("1.4 - exige especialidade", async () => {
        const res = await request(app).post("/api/funcionarios").send(funcionario({ especialidade: "  " }));
        expect(res.status).toBe(400);
    });
});

describe("2. Agenda", () => {
    test("2.1 - cria agenda", async () => {
        const res = await criarAgenda();
        expect(res.status).toBe(200);
        expect(res.body.id).toBeDefined();
    });

    test("2.2 - rejeita status fora do enum", async () => {
        expect((await criarAgenda({ status: "Invalido" })).status).toBe(422);
    });

    test.todo("2.2 - marcar Atrasada automaticamente e Cancelada após 20 minutos (não implementado)");

    test("2.3 - aceita descrição e rejeita acima de 1000 caracteres", async () => {
        expect((await criarAgenda({ descricao: "sem produtos" })).body.descricao).toBe("sem produtos");
        const longa = await criarAgenda({ data_horario: "2026-10-10T12:00:00Z", descricao: "a".repeat(1001) });
        expect(longa.status).toBe(422);
    });

    test("2.4 - valor total é a soma do serviço com os produtos", async () => {
        const res = await criarAgenda({ valor_total: { corte: 50, creme: 25.5 } });
        expect(Number(res.body.valor_total)).toBe(75.5);
    });
});

describe("3. Serviço", () => {
    test("3.1 - permite serviço sem desconto", async () => {
        const res = await criarServico({ nome: "barba", desconto: null });
        expect(res.status).toBe(201);
        expect(res.body.desconto).toBeNull();
    });

    test("3.1 - aplica desconto", async () => {
        const res = await request(app)
            .patch(`/api/servicos/${base.servico.id}`).set(comoAdmin()).send({ desconto: 10 });
        expect(res.status).toBe(200);
        expect(Number(res.body.desconto)).toBe(10);
    });

    test("3.2 - não permite nome repetido, mesmo com outra caixa", async () => {
        expect((await criarServico({ nome: "CORTE" })).status).toBe(409);
    });

    test("3.2 - salva o nome em minúsculas", async () => {
        expect((await criarServico({ nome: "SOBRANCELHA" })).body.nome).toBe("sobrancelha");
    });

    test("3.3 - não permite nome nulo", async () => {
        expect((await criarServico({ nome: null })).status).toBe(400);
    });

    test.each([
        [" barba ", "barba"],
        ["hidratação", "hidratacao"],
        ["barba!", "barba"]
    ])("3.3 - normaliza %j para %j", async (entrada, esperado) => {
        expect((await criarServico({ nome: entrada })).body.nome).toBe(esperado);
    });

    test("3.4 - pesquisa por parte do nome", async () => {
        const res = await request(app).get("/api/servicos?nome=cor");
        expect(res.body).toHaveLength(1);
    });

    // Falha conhecida: a busca usa "contains", que exige letras consecutivas.
    test.fails("3.4 - pesquisa por letras na ordem (crt -> corte)", async () => {
        const res = await request(app).get("/api/servicos?nome=crt");
        expect(res.body).toHaveLength(1);
    });
});

describe("4. Geral", () => {
    test("4.1 - pesquisa parcial de funcionário", async () => {
        const res = await request(app).get("/api/funcionarios?nome=jo");
        expect(res.body).toHaveLength(1);
    });

    // Falha conhecida: o controller de clientes lê req.body no GET e ignora a query string.
    test.fails("4.1 - pesquisa parcial de cliente", async () => {
        const res = await request(app).get("/api/clientes?nome=mar");
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(1);
    });

    // Falha conhecida: GET /api/agendas ainda é público.
    test.fails("4.2 - somente o administrador vê todas as agendas", async () => {
        const res = await request(app).get("/api/agendas").send({});
        expect(res.status).toBe(401);
    });

    test("cliente: cria com nome em minúsculas", async () => {
        const res = await request(app).post("/api/clientes").send({ nome: "Lopes", telefone: "3899178-9663" });
        expect(res.status).toBe(200);
        expect(res.body.nome).toBe("lopes");
    });

    test("cliente: nome repetido e telefone repetido pedem tratamento", async () => {
        const repetido = await request(app).post("/api/clientes").send({ nome: "Maria", telefone: "(38)99999-0000" });
        expect(repetido.body.status).toBe(409);

        const outro = { nome: "Rodolfo", telefone: base.cliente.telefone };
        expect((await request(app).post("/api/clientes").send(outro)).body.type).toBe("REQUIRES_CONFIRMATION");

        const confirmado = await request(app).post("/api/clientes").send({ ...outro, confirmation: true });
        expect(confirmado.body.nome).toBe("rodolfo");
        expect(await prisma.cliente.count()).toBe(2);
    });
});
