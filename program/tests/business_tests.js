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
        await prisma.cliente.deleteMany(); // Apaga todas as linhas desta tabela sql, todo o conteúdo é zerado a cada teste.
    }
);

afterAll(
    async () => {
        envSetup.end();
        await prisma.agenda.deleteMany(); // Apaga todo o conteúdo da tabela agenda.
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
    '2.1. Criar agenda obrigatória, sucesso',
    async () => {
        const agenda1 = {
            cliente_fk: 1,
            funcionario_fk: 1,
            data_horario: new Date(),
            status: "Em_Trabalho",
            descricao: "Deseja que todos os serviços sejam feito totalmente na zero.",
            servicos_fks: [1, 2, 3, 4]
        };

        const operacoesCliente = {
            creme: 25.00,
            deliniador: 40.50,
        };

        const calcularCobranca = await request(app).post(`${homePage}/agendas/valor-total/1`).send(operacoesCliente);
        
        expect(calcularCobranca.status).toBe(200);

        const criarAgenda1 = {
            ...agenda1,
            valor_total: calcularCobranca.body.total
        };
        
        let resposta = await request(app).post(`${homePage}/agendas`).send(criarAgenda1);

        expect(resposta.status).toBe(201);
        expect(resposta.body).toMatchObject(criarAgenda1);
    }
);

test(
    '2.2. Criar agenda,rejeitar status que não existe no enum',
    async () => {
        const resposta = await request(app)
            .patch('/agendas/1/status')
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
            telefone: "(38)99178-9663"
        };
        
        const resposta = await request(app).post(`${homePage}/clientes`).send(cliente1);

        console.log(resposta.body);

        expect(resposta.status).toBe(201);
        expect(resposta.body.nome).toBe(cliente1.nome.toLowerCase());
        expect(resposta.body.telefone).toBe(cliente1.telefone);
    }
);

test(
    '4.2. Criar Cliente, clientes com dados duplicados',
    async () => {
        const cliente1 = { nome: "Carlos", telefone: "(38)99108-9663" };
        const cliente2 = { nome: "Samantha", telefone: "(38)99108-9663" };

        const resposta1 = await request(app).post(`${homePage}/clientes`).send(cliente1);
        let resposta2 = await request(app).post(`${homePage}/clientes`).send(cliente2);

        expect(resposta2.body).toStrictEqual(
            {
                status: 409,
                type: 'CANCELLED_BY_USER',
                message: 'Confirmação rejeitada, cancelando...'
            }
        );

        cliente2.confirmation = true;
        resposta2 = await request(app).post(`${homePage}/clientes`).send(cliente2);

        expect(resposta2.status).toBe(201);

    }
);