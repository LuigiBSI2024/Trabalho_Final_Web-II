import prisma from "../configuration/prismaDatabase.js";
import { Conflict } from "../middlewares/commonExceptions.js";
import * as clienteSchema from "../zodSchemas/clienteSchema.js";
import { parseCommonId } from "../zodSchemas/idSchema.js";
import * as notifier from "./notifier.js";

const clientReturns = {
    id: true,
    nome: true,
    telefone: true
};

async function businessLogicCheck(data) {
    let doesExist = await prisma.cliente.findFirst(
        {
            where: {
                nome: data.nome
            },
            select: {
                id: true
            }
        }
    );

    if(doesExist) {
        throw new Conflict(`Este cliente: ${data.nome}, já está registrado.`);
    }

    let dubiousData = await prisma.cliente.findFirst(
        {
            where: {
                telefone: data.telefone
            },
            select: {
                id: true
            }
        }        
    );

    let proceed = true;

    if(dubiousData) {
        const newEvent = {
            status: 409,
            type: 'REQUIRES_CONFIRMATION',
            message: `Este número de telefone: ${data.telefone}, 
                já está registrado. Deseja prosseguir assim mesmo?`
        };

        proceed = await notifier.carrier(newEvent, data);

    }

    if(proceed !== true) {
        return {
            status: 409,
            type: 'CANCELLED_BY_USER',
            message: 'Confirmação rejeitada, cancelando...'
        }
    }
    return null; // Sem erros ou impedimentos.
}

export async function create(data) {
    try {
        const zodValidation = clienteSchema.parseCliente.parse(data);
        let check = await businessLogicCheck(zodValidation);
        
        if(check) {
            return check;
        }
    
        const criarCliente = await prisma.cliente.create(
            {
                data: zodValidation,
                select: clientReturns
            }
        );

        return criarCliente;
    } catch(error) {
        throw error;
    }
}

export async function update(data) {
    if(!data.id) {
        throw new Error("ID obrigatório para atualização.");
    }

    try {
        const zodValidation = clienteSchema.parseCliente.partial().parse(data);
        let dubiousData;
        const targetId = zodValidation.id;

        delete zodValidation.id; // Deleta o id do objeto para não causar erro no Prisma.

        if(zodValidation.telefone) {
            dubiousData = await prisma.cliente.findUnique(
                {
                    where: {
                        telefone: zodValidation.telefone,
                        NOT: { 
                            id: targetId
                        } // Ignora o próprio cliente para não gerar falso conflito.
                    },
                    select: {
                        id: true
                    }
                }
            );
        }

        let proceed = true;

        if(dubiousData) {
            const newEvent = {
                status: 409,
                type: 'REQUIRES_CONFIRMATION',
                message: `Este número de telefone: ${zodValidation.telefone}, 
                    já está registrado. Deseja prosseguir assim mesmo?`
            };

            proceed = await notifier.carrier(newEvent, data);

        }

        if(proceed !== true) {
            return {
                status: 409,
                type: 'CANCELLED_BY_USER',
                message: 'Operação necessária falhou, abortando...'
            }
        }

        const atualizarCliente = await prisma.cliente.update(
            {
                where: { 
                    id: targetId
                },
                data: zodValidation,
                select: clientReturns
            }
        );

        return atualizarCliente;
    } catch(error) {
        throw error;
    }
}

export async function search(params = {}) {
    if(params.id) {
        const cliente = await prisma.cliente.findUnique(
            {
                where: {
                    id: params.id
                },
                select: clientReturns
            }
        );

        return cliente ? [cliente] : [];
    }

    const searchValues = {};
    
    if(params.nome) {
        searchValues.nome = {
            contains: params.nome,
            mode: 'insensitive'
        }
    }

    if(params.telefone) {
        searchValues.telefone = {
            contains: String(params.telefone)
        };
    }

    const clientes = await prisma.cliente.findMany(
        {
            where: Object.keys(searchValues).length > 0 ? searchValues : undefined,
            take: 50, // Os primeiros 50 items correspondentes, parcialmente ou não.
            select: clientReturns
        }           
    );

    return clientes;
}

export async function purge(data) {
    if(!data.id) {
        throw  new Error("ID obrigatório para expurgar o registro desejado");
    }

    try {
        const parsedId = parseCommonId.parse(
            { id: data.id }
        );
        
        const clienteDeletado = await prisma.cliente.delete( 
            {
                where: { id: parsedId.id }, 
                select: clientReturns
            }
        );

        return clienteDeletado;
    } catch(error) {
        throw error;
    }
}