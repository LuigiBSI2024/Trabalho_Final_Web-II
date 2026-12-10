import { expect, test, beforeAll, afterAll, beforeEach } from "vitest";
import request from "supertest";
import app from "../app.js";
import * as envSetup from "./configuration/env_setup.js";
import prisma from "../configuration/prismaDatabase.js";

const homePage = "/api";

beforeAll(
    () => {
        envSetup.start();
    }
);

beforeEach(
    async () => {
        await prisma.cliente.deleteMany();
        await prisma.agenda.deleteMany();
    }
);

afterAll(
    async () => {
        envSetup.end();
        await prisma.cliente.deleteMany();
        await prisma.agenda.deleteMany();
    }
);

test(
    '1.1 - não permitir duas agendas do mesmo funcionário no mesmo horário',
    async () => {
        const primeiraAgenda = {
            funcionarioId: 1,
            dataHora: '2026-10-10T10:00:00'
        };

        const segundaAgenda = {
            funcionarioId: 1,
            dataHora: '2026-10-10T10:00:00'
        };

        await request(app).post('/agendas').send(primeiraAgenda);

        const resposta = await request(app).post('/agendas').send(segundaAgenda);
        
        expect(resposta.status).toBeGreaterThanOrEqual(400);
    }
);

test(
    '1.1 - permitir agenda do mesmo funcionário em outro horário',
    async () => {
        const agenda = {
            funcionarioId: 1,
            dataHora: '2026-10-10T11:00:00'
        };

        const resposta = await request(app).post('/agendas').send(agenda);
        
        expect(resposta.status).toBe(201);
    }
);

test(
    '1.2 - não permitir funcionário sem serviço',
    async () => {
        const funcionario = {
            nome: 'João',
            especialidade: 'Corte',
            servicos: []
        };

        const resposta = await request(app).post('/funcionarios').send(funcionario);
        expect(resposta.status).toBe(400);
    }
);

test(
    '1.2 - permitir funcionário com um serviço',
    async () => {
        const funcionario = {
            nome: 'João',
            especialidade: 'Corte',
            servicos: [1]
        };

        const resposta = await request(app).post('/funcionarios').send(funcionario);
        expect(resposta.status).toBe(201);
    }
);

test(
    '1.3 - registrar horario_iniciado (PATCH)',
    async () => {
        const dados = {
            horario_iniciado: '2026-10-10T08:00:00'
        };

        await request(app).patch('/funcionarios/1').send(dados);

        const resposta = await request(app).get('/funcionarios/1');

        expect(resposta.body.horario_iniciado).toBe(dados.horario_iniciado);
    }
);

test(
    '2.1. Criar Agenda obrigatória, sucesso',
    async () => {
        const agenda = {
            cliente_fk: 1,
            funcionario_fk: 1,
            data_horario: new Date().toDateString(), // Formatado para um objeto compatível.,
            status: "Em_Trabalho",
            descricao: "Deseja que todos os serviços sejam feito totalmente na zero.",
            servicos: [1, 2, 3, 4]
        };

        console.log("Abacaxi " + agenda.data_horario);

        const operacoesCliente = {
            creme: 25.00,
            deliniador: 40.50,
        };

        const resposta = await request(app)
            .post(`${homePage}/agendas/`)
            .send(
                {
                    ...agenda,
                    valor_total: operacoesCliente
                }
            );
        expect(resposta.body).toBe(1);
    }
);

test(
    '2.2. Criar agenda,rejeitar status que não existe no enum',
    async () => {
        const resposta = await request(app)
            .patch(`${homePage}/agendas/`)
            .send({ status: 'Status inválido' });

        expect(resposta.status).toBe(400);
    }
);

test(
    '2.4 - calcular valor total somente com serviço (GET com payload ou POST para cálculo)',
    async () => {
        const dados = {
            servicos: [{ valor: 30 }],
            produtos: []
        };

        const resposta = await request(app).post('/calculos/valor-total').send(dados);

        expect(resposta.body).toBe(30);
    }
);

test(
    '4.1. Criar cliente, sucesso',
    async () => {
        const cliente1 = {
            nome: "Lopes da Silva",
            telefone: "3899178-9663"
        };
        
        const resposta = await request(app).post(`${homePage}/clientes`).send(cliente1);

        console.log(resposta.body);

        expect(resposta.status).toBe(200);
        expect(resposta.body.nome).toBe(cliente1.nome.toLowerCase());
        expect(resposta.body.telefone).toBe(cliente1.telefone);
    }
);

test(
    '4.2. Criar Cliente, clientes com dados duplicados, falha',
    async () => {
        const cliente1 = { nome: "Carlos", telefone: "(38)99108-9663" };
        const cliente2 = { nome: "Carlos", telefone: "(38)99108-9663" };

        const resposta1 = await request(app).post(`${homePage}/clientes`).send(cliente1);
        let resposta2 = await request(app).post(`${homePage}/clientes`).send(cliente2);

        cliente2.confirmation = true;
        expect(resposta2.body.status).toBe(409);

        const cliente3 = { nome: "Rodolfo", telefone: "(38)99108-9663" };
        let resposta3 = await request(app).post(`${homePage}/clientes`).send(cliente3);
        expect(resposta3.body.status).toBe(409);
    }
);


test(
    '4.3. Criar Cliente, clientes com dados duplicados, sucesso',
    async () => {
        const cliente1 = { nome: "Carlos", telefone: "(38)99108-9663" };
        const cliente2 = { nome: "Carlos", telefone: "(38)99108-9663" };

        const resposta1 = await request(app).post(`${homePage}/clientes`).send(cliente1);
        let resposta2 = await request(app).post(`${homePage}/clientes`).send(cliente2);

        cliente2.confirmation = true;
        expect(resposta2.body.status).toBe(409);

        let cliente3 = { nome: "Rodolfo", telefone: "(38)99108-9663" };
        let resposta3 = await request(app).post(`${homePage}/clientes`).send(cliente3);
        expect(resposta3.body.status).toBe(409);

        cliente3 = { nome: "Rodolfo", telefone: "(38)99108-9663", confirmation: true };
        resposta3 = await request(app).post(`${homePage}/clientes`).send(cliente3);
        expect(resposta3.body.nome).toBe(cliente3.nome.toLowerCase());
        expect(resposta3.body.telefone).toBe(cliente3.telefone);
    }
);