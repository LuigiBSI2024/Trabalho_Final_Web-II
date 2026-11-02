import { expect, test, beforeAll, afterAll } from "vitest";
import request from "supertest";
import app from "../app";
import * as envSetup from "./configuration/env_setup";

beforeAll(
    () => {
        envSetup.start();
    }
);

afterAll(
    () => {
        envSetup.end();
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
    '2.2 - aceitar status Em trabalho (PATCH)',
    async () => {
        const resposta = await request(app)
            .patch('/agendas/1/status')
            .send({ status: 'Em trabalho' });

        expect(resposta.status).toBe(200);
    }
);

test(
    '2.2 - rejeitar status que não existe no enum',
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
    '4.1 Criar cliente, sucesso',
    async () => {
        const cliente1 = {
            nome: "Paola da Silva",
            telefone: "(38)99108-9663"
        };
        
        const resposta = await request(app).post('/clients').send(cliente1);

        expect(resposta.status).toBe(201);
        expect(resposta.body.nome).toBe(cliente1.nome.toLowerCase());
        expect(resposta.body.telefone).toBe(cliente1.telefone);
    }
);

test(
    '4.2 Criar Cliente, rejeitar clientes com dados duplicados',
    async () => {
        const cliente1 = { nome: "Carlos", telefone: "(38)99108-9663" };
        const cliente2 = { nome: "Samantha", telefone: "(38)99108-9663" };

        await request(app).post('/clients').send(cliente1);
        const resposta2 = await request(app).post('/clients').send(cliente2);

        expect(resposta2.body).toEqual(
            expect.objectContaining({
                status: 'CANCELLED_BY_USER',
                message: 'Operação necessária falhou, abortando...'
            })
        );
    }
);