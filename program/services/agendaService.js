import prisma from "../configuration/prismaDatabase.js";
import * as agendaSchema from "../zodSchemas/agendaSchema.js";
import { parseCommonId } from "../zodSchemas/idSchema";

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

async function sumTotalValue(values) { // Use para valores negativos ou positivos.
    let total = 0;
    
    values.forEach(
        (item) => { 
            total += Number(item) || 0;
        }
    );
    
    return total;
};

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

    if(data.descricao?.length() > 1000) {
        return {
            status: 413,
            type: 'TOO_LARGE',
            message: `A quantidade máxima de caracteres é 1000, tente
                reescrever de maneira concisa.`,
        };
    }

    return false;
}

export async function create(data) {
    try {
        data.valor_total = sumTotalValue(Object.values(data.valor_total));

        const zodValidation = agendaSchema.parseAgenda.parse(data);

        let check = await businessLogicCheck(zodValidation);
        
        if(check) {
            return check;
        }
    
        const criarAgenda = await prisma.agenda.create(
            {
                data: zodValidation,
                select: agendaReturns
            }
        );

        return criarAgenda;
    } catch(error) {
        throw error;
    }
}

export async function update(data) {
    if(!data.id) {
        throw new Error("ID obrigatório para atualização.");
    }

    try {
        const check = businessLogicCheck(data);
        const zodValidation = agendaSchema.parseAgenda.partial().parse(data);

        if(check) {
            return check;
        }

        const atualizarAgenda = await prisma.agenda.update(
            {
                where: { 
                    id: zodValidation.id
                },
                data: zodValidation,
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
                    id: params.cliente_fk
                },
                select: agendaReturns
            }
        );

        return agenda ? [agenda] : [];
    }

    if(params.funcionario_fk) {
        const agenda = await prisma.agenda.findMany(
            {
                where: {
                    id: params.funcionario_fk
                },
                select: agendaReturns
            }
        );

        return agenda ? [agenda] : [];
    }

    const searchValues = {};
    
    if(params.dataHorario) {
        searchValues.dataHorario = new Date(params.dataHorario);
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
        const parsedId = parseCommonId.parse(
            { id: data.id }
        );
        
        const agendaDeletada = await prisma.agenda.delete( 
            {
                where: { id: parsedId.id }, 
                select: agendaReturns
            }
        );

        return agendaDeletada;
    } catch(error) {
        throw error;
    }
}