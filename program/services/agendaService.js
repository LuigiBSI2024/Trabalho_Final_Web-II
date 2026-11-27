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

async function businessLogicCheck(data) {
    const horarioDesejado = new Date(data.dataHorario);
    horarioDesejado.setMilliseconds(0);
    horarioDesejado.setSeconds(0);

    let scheduleConflict = await prisma.agenda.findFirst(
        {
            where: {
                funcionario_fk: data.funcionario_fk,
                data_horario: horarioDesejado
            },
            select: {
                id: true
            }
        }
    );

    if(scheduleConflict) {
        throw new Conflict(`Este horário ${data.dataHorario}, já está reservado.`);
    }

    if(data.descricao?.length > 1000) {
        return {
            status: 422,
            type: 'UNPROCESSABLE_CONTENT',
            message: `A quantidade máxima de caracteres é 1000, tente
                reescrever de maneira concisa.`,
        };
    }

    return false;
}

export async function create(data) {
    try {
        data.valor_total = sumTotalValue(Object.values(data.valor_total));
        
        let horarioDesejado = new Date(data.dataHorario);
        horarioDesejado.setMilliseconds(0);
        horarioDesejado.setSeconds(0);
        
        data.dataHorario = horarioDesejado;

        let check = await businessLogicCheck(data);
        
        if(check) {
            return check;
        }
    
        const criarAgenda = await prisma.agenda.create(
            {
                data: data,
                select: agendaReturns
            }
        );

        return criarAgenda;
    } catch(error) {
        throw error;
    }
}

export async function update(data) {
    try {
        if(!data.id) {
            throw new Error("ID obrigatório para atualização.");
        }

        if(data.valor_total) {
            data.valor_total = sumTotalValue(Object.values(data.valor_total));
        }

        if(data.dataHorario) {
            let horarioDesejado = new Date(data.dataHorario);
            horarioDesejado.setMilliseconds(0);
            horarioDesejado.setSeconds(0);
        
            data.dataHorario = horarioDesejado;
        }

        const check = await businessLogicCheck(data);

        if(check) {
            return check;
        }

        const atualizarAgenda = await prisma.agenda.update(
            {
                where: { 
                    id: data.id
                },
                data: data,
                select: agendaReturns
            }
        );

        return atualizarAgenda;
    } catch(error) {
        throw error;
    }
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