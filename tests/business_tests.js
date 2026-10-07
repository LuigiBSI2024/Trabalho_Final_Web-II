import test from 'node:test';
import assert from 'node:assert/strict';

const sistema = {
    criarFuncionario: async (dados) => {
        throw new Error('IMPLEMENTAR');
    },

    criarAgenda: async (dados) => {
        throw new Error('IMPLEMENTAR');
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

        await assert.rejects(
            () => sistema.criarAgenda(segundaAgenda)
        );
    }
);

test(
    '1.1 - permitir agenda do mesmo funcionário em outro horário',
    async () => {
        const agenda = {
            funcionarioId: 1,
            dataHora: '2026-10-10T11:00:00'
        };

        await assert.doesNotReject(
            () => sistema.criarAgenda(agenda)
        );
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

        await assert.rejects(
            () => sistema.criarFuncionario(funcionario)
        );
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

        await assert.doesNotReject(
            () => sistema.criarFuncionario(funcionario)
        );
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

        await assert.doesNotReject(
            () => sistema.criarFuncionario(funcionario)
        );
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

        assert.equal(
            funcionario.horario_iniciado,
            dados.horario_iniciado
        );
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

        assert.equal(
            funcionario.horario_finalizado,
            dados.horario_finalizado
        );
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

        await assert.rejects(
            () => sistema.criarFuncionario(funcionario)
        );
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

        await assert.rejects(
            () => sistema.criarFuncionario(funcionario)
        );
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

        await assert.doesNotReject(
            () => sistema.criarFuncionario(funcionario)
        );
    }
);

test(
    '2.1 - permitir criação de uma agenda',
    async () => {
        const agenda = {
            funcionarioId: 1,
            dataHora: '2026-10-10T10:00:00'
        };

        await assert.doesNotReject(
            () => sistema.criarAgenda(agenda)
        );
    }
);

test(
    '2.2 - aceitar status Em trabalho',
    async () => {
        await assert.doesNotReject(
            () => sistema.atualizarStatusAgenda(1, 'Em trabalho')
        );
    }
);

test(
    '2.2 - aceitar status Cancelada',
    async () => {
        await assert.doesNotReject(
            () => sistema.atualizarStatusAgenda(1, 'Cancelada')
        );
    }
);

test(
    '2.2 - aceitar status Concluída',
    async () => {
        await assert.doesNotReject(
            () => sistema.atualizarStatusAgenda(1, 'Concluída')
        );
    }
);

test(
    '2.2 - aceitar status Atrasada',
    async () => {
        await assert.doesNotReject(
            () => sistema.atualizarStatusAgenda(1, 'Atrasada')
        );
    }
);

test(
    '2.2 - rejeitar status que não existe no enum',
    async () => {
        await assert.rejects(
            () => sistema.atualizarStatusAgenda(1, 'Status inválido')
        );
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

        assert.equal(
            resultado.status,
            'Atrasada'
        );
    }
);

test(
    '2.2 - cancelar agenda após mais de 20 minutos de atraso',
    async () => {
        const resultado = await sistema.atualizarStatusAgenda(
            1,
            'Cancelada'
        );

        assert.equal(
            resultado.status,
            'Cancelada'
        );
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

        assert.equal(
            resultado.descricao,
            descricao
        );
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

        assert.equal(resultado, 30);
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

        assert.equal(resultado, 40);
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

        assert.equal(resultado, 65);
    }
);
