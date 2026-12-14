import prisma from "../configuration/prismaDatabase.js";
import { Conflict } from "../exceptions/commonExceptions.js"

const agendaReturns = {
    id: true,
    cliente_fk: true,
    funcionario_fk: true,
    data_horario: true,
    valor_total: true,
    status: true,
    descricao: true,
    created_at: true,
    updated_at: true
};

function sumTotalValue(values) { // Use para valores negativos ou positivos.
    let total = 0;

    for(const item of values) {
        if(typeof item === 'boolean' || item === null || item === '' || !Number.isFinite(Number(item)) ) {
            return {
                status: 422,
                type: 'UNPROCESSABLE_CONTENT',
                message: `O valor a ser somado é um(a) ${typeof(item)}, portanto não pode ser somado.`
            }
        } 
        total += Number(item);
    }
    
    return total;
}

function normalizeDate(data) {
    // Aceita dataHorario ou data_horario, mas o que será usado será dados.data_horario.
    const { dataHorario, ...dados } = data;
    const valor = dataHorario ?? dados.data_horario;

    if(valor !== undefined) {
        const horario = new Date(valor);
        horario.setSeconds(0, 0);
        dados.data_horario = horario;
    }

    return dados;
}

async function businessLogicCheck(data, id) {
    if(data.data_horario !== undefined && Number.isNaN(data.data_horario.getTime())) {
        return {
            status: 422,
            type: 'UNPROCESSABLE_CONTENT',
            message: 'Data ou horário inválido.'
        };
    }

    if(data.descricao?.length > 1000) {
        return {
            status: 422,
            type: 'UNPROCESSABLE_CONTENT',
            message: 'A quantidade máxima de caracteres é 1000, tente reescrever de maneira concisa.'
        };
    }

    if(data.funcionario_fk && data.data_horario) {
        const scheduleConflict = await prisma.agenda.findFirst(
            {
                where: {
                    funcionario_fk: data.funcionario_fk,
                    data_horario: data.data_horario,
                    id: id ? { not: id } : undefined // Ignora o próprio registro sem falhar no update.
                },
                select: {
                    id: true
                }
            }
        );

        if(scheduleConflict) {
            throw new Conflict(`O horário ${data.data_horario.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })} já está reservado.`);
        }
    }

    return false;
}

export async function create(data) {
    const dados = normalizeDate(data);
    const total = sumTotalValue(Object.values(dados.valor_total));

    if(typeof total !== 'number') {
        return total;
    }

    dados.valor_total = total;

    const check = await businessLogicCheck(dados);

    if(check) {
        return check;
    }

    dados.servicos = dados.servicos = {
        connect: dados.servicos.map(
            id => ({id})
        )
    }

    return prisma.agenda.create(
        {
            data: dados,
            select: agendaReturns
        }
    );
}

export async function update(data) {
    if(!data.id) {
        throw new Error("ID obrigatório para atualização.");
    }

    const { id, ...dados } = normalizeDate(data);

    if(dados.valor_total !== undefined) {
        const total = sumTotalValue(Object.values(dados.valor_total));

        if(typeof total !== 'number') {
            return total;
        }

        dados.valor_total = total;
    }

    let dadosParaChecar = dados;

    if(dados.data_horario || dados.funcionario_fk) {
        const atual = await prisma.agenda.findUnique({ where: { id } });
        dadosParaChecar = { ...atual, ...dados };
    }

    const check = await businessLogicCheck(dadosParaChecar, id);

    if(check) {
        return check;
    }

    return prisma.agenda.update(
        {
            where: { id },
            data: dados,
            select: agendaReturns
        }
    );
}

export async function search(params = {}) {
    if(params.cliente_fk) {
        const agenda = await prisma.agenda.findMany(
            {
                where: {
                    cliente_fk: params.cliente_fk
                },
                select: agendaReturns
            }
        );

        return agenda;
    }

    if(params.funcionario_fk) {
        const agenda = await prisma.agenda.findMany(
            {
                where: {
                    funcionario_fk: params.funcionario_fk
                },
                select: agendaReturns
            }
        );

        return agenda;
    }

    const searchValues = {};
    
    if(params.dataHorario) {
        let horarioProcurado = new Date(params.dataHorario);
        horarioProcurado.setMilliseconds(0);
        horarioProcurado.setSeconds(0);

        searchValues.data_horario = horarioProcurado;
    }

    const agendas = await prisma.agenda.findMany(
        {
            where: Object.keys(searchValues).length > 0 ? searchValues : undefined,
            take: 50, // Os primeiros 50 items correspondentes, parcialmente ou não.
            select: agendaReturns
        }           
    );

    return agendas;
}

export async function purge(data) {
    if(!data.id) {
        throw  new Error("ID obrigatório para expurgar o registro desejado");
    }

    try {
        const agendaDeletada = await prisma.agenda.delete( 
            {
                where: { id: data.id }, 
                select: agendaReturns
            }
        );

        return agendaDeletada;
    } catch(error) {
        throw error;
    }
}