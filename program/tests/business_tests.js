import * as clientService from "../services/clientService";
import { expect, test, beforeAll, afterAll } from "vitest";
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

const sistema = {
    criarFuncionario: async (dados) => {
        throw new Error('IMPLEMENTAR');
    },

    criarAgenda: async (dados) => {
        throw new Error('IMPLEMENTAR');
    },

    criarCliente: async (dados) => {
        return await clientService.create(dados);
    },

    registrarHorario: async (funcionarioId, dados) => {
        throw new Error('IMPLEMENTAR');
    },

    buscarFuncionario: async (funcionarioId) => {
        throw new Error('IMPLEMENTAR');
    },

    atualizarStatusAgenda: async (agendaId, status) => {
        throw new Error('IMPLEMENTAR');
    },

    calcularValorTotal: async (dados) => {
        throw new Error('IMPLEMENTAR');
    }
};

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

        await sistema.criarAgenda(primeiraAgenda);

        await expect(
            sistema.criarAgenda(segundaAgenda)
        ).rejects.toThrow();
    }
);

test(
    '1.1 - permitir agenda do mesmo funcionário em outro horário',
    async () => {
        const agenda = {
            funcionarioId: 1,
            dataHora: '2026-10-10T11:00:00'
        };

        await expect(
            sistema.criarAgenda(agenda)
        ).resolves.not.toThrow();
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

        await expect(
            sistema.criarFuncionario(funcionario)
        ).rejects.toThrow();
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

        await expect(
            sistema.criarFuncionario(funcionario)
        ).resolves.not.toThrow();
    }
);

test(
    '1.2 - permitir funcionário com vários serviços',
    async () => {
        const funcionario = {
            nome: 'João',
            especialidade: 'Corte',
            servicos: [1, 2, 3]
        };

        await expect(
            sistema.criarFuncionario(funcionario)
        ).resolves.not.toThrow();
    }
);

test(
    '1.3 - registrar horario_iniciado',
    async () => {
        const dados = {
            horario_iniciado: '2026-10-10T08:00:00'
        };

        await sistema.registrarHorario(1, dados);

        const funcionario = await sistema.buscarFuncionario(1);

        expect(funcionario.horario_iniciado).toBe(dados.horario_iniciado);
    }
);

test(
    '1.3 - registrar horario_finalizado',
    async () => {
        const dados = {
            horario_finalizado: '2026-10-10T18:00:00'
        };

        await sistema.registrarHorario(1, dados);

        const funcionario = await sistema.buscarFuncionario(1);

        expect(funcionario.horario_finalizado).toBe(dados.horario_finalizado);
    }
);

test(
    '1.4 - não permitir especialidade vazia',
    async () => {
        const funcionario = {
            nome: 'João',
            especialidade: '',
            servicos: [1]
        };

        await expect(
            sistema.criarFuncionario(funcionario)
        ).rejects.toThrow();
    }
);

test(
    '1.4 - não permitir especialidade nula',
    async () => {
        const funcionario = {
            nome: 'João',
            especialidade: null,
            servicos: [1]
        };

        await expect(
            sistema.criarFuncionario(funcionario)
        ).rejects.toThrow();
    }
);

test(
    '1.4 - permitir funcionário com especialidade preenchida',
    async () => {
        const funcionario = {
            nome: 'João',
            especialidade: 'Corte de cabelo',
            servicos: [1]
        };

        await expect(
            sistema.criarFuncionario(funcionario)
        ).resolves.not.toThrow();
    }
);

test(
    '2.1 - permitir criação de uma agenda',
    async () => {
        const agenda = {
            funcionarioId: 1,
            dataHora: '2026-10-10T10:00:00'
        };

        await expect(
            sistema.criarAgenda(agenda)
        ).resolves.not.toThrow();
    }
);

test(
    '2.2 - aceitar status Em trabalho',
    async () => {
        await expect(
            sistema.atualizarStatusAgenda(1, 'Em trabalho')
        ).resolves.not.toThrow();
    }
);

test(
    '2.2 - aceitar status Cancelada',
    async () => {
        await expect(
            sistema.atualizarStatusAgenda(1, 'Cancelada')
        ).resolves.not.toThrow();
    }
);

test(
    '2.2 - aceitar status Concluída',
    async () => {
        await expect(
            sistema.atualizarStatusAgenda(1, 'Concluída')
        ).resolves.not.toThrow();
    }
);

test(
    '2.2 - aceitar status Atrasada',
    async () => {
        await expect(
            sistema.atualizarStatusAgenda(1, 'Atrasada')
        ).resolves.not.toThrow();
    }
);

test(
    '2.2 - rejeitar status que não existe no enum',
    async () => {
        await expect(
            sistema.atualizarStatusAgenda(1, 'Status inválido')
        ).rejects.toThrow();
    }
);

test(
    '2.2 - marcar agenda como Atrasada automaticamente',
    async () => {
        const agenda = {
            id: 1,
            funcionarioId: 1,
            dataHora: '2026-10-10T10:00:00',
            status: 'Atrasada'
        };

        const resultado = await sistema.criarAgenda(agenda);

        expect(resultado.status).toBe('Atrasada');
    }
);

test(
    '2.2 - cancelar agenda após mais de 20 minutos de atraso',
    async () => {
        const resultado = await sistema.atualizarStatusAgenda(
            1,
            'Cancelada'
        );

        expect(resultado.status).toBe('Cancelada');
    }
);

test(
    '2.3 - armazenar descrição da agenda',
    async () => {
        const descricao =
            'Cliente possui preferência de corte curto.';

        const agenda = {
            funcionarioId: 1,
            dataHora: '2026-10-10T10:00:00',
            descricao
        };

        const resultado = await sistema.criarAgenda(agenda);

        expect(resultado.descricao).toBe(descricao);
    }
);

test(
    '2.4 - calcular valor total somente com serviço',
    async () => {
        const dados = {
            servicos: [
                {
                    valor: 30
                }
            ],
            produtos: []
        };

        const resultado = await sistema.calcularValorTotal(dados);

        expect(resultado).toBe(30);
    }
);

test(
    '2.4 - calcular valor total com serviço e produto',
    async () => {
        const dados = {
            servicos: [
                {
                    valor: 30
                }
            ],
            produtos: [
                {
                    valor: 10
                }
            ]
        };

        const resultado = await sistema.calcularValorTotal(dados);

        expect(resultado).toBe(40);
    }
);

test(
    '2.4 - calcular valor total com vários serviços e produtos',
    async () => {
        const dados = {
            servicos: [
                {
                    valor: 30
                },
                {
                    valor: 20
                }
            ],
            produtos: [
                {
                    valor: 10
                },
                {
                    valor: 5
                }
            ]
        };

        const resultado = await sistema.calcularValorTotal(dados);

        expect(resultado).toBe(65);
    }
);

test(
    '4.1 Criar cliente, sucesso',
    async () => {
        const cliente1 = {
            nome: "Paola da Silva",
            telefone: "(38)99108-9663"
        };
        const resultado1 = await sistema.criarCliente(cliente1);

        cliente1.nome = cliente1.nome.toLowerCase(); // O parse de zodSchemas torna o nome minúsculo, por isso foi ajustado aqui.

        expect(resultado1.nome).toBe(cliente1.nome);
        expect(resultado1.telefone).toBe(cliente1.telefone);
    }
);

test(
    '4.2 Criar Cliente, rejeitar clientes com dados duplicados',
    async () => {
        const cliente1 = {
            nome: "Carlos",
            telefone: "(38)99108-9663"
        };

        const cliente2 = {
            nome: "Samantha",
            telefone: "(38)99108-9663"
        }

        const resultado1 = await sistema.criarCliente(cliente1);
        const resultado2 = await sistema.criarCliente(cliente2);

        expect(resultado2).toEqual(
            {
                status: 'CANCELLED_BY_USER',
                message: 'Operação necessária falhou, abortando...'
            }
        );
    }
);