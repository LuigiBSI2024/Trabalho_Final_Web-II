import prisma from "../configuration/prismaDatabase.js";
import { Conflict } from "../exceptions/commonExceptions.js";

const clientReturns = {
    id: true,
    nome: true,
    telefone: true,
    foto_perfil: true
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
        return {
            message: `Este cliente: ${data.nome}, já está registrado.`,
            status: 409
        }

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

    if(dubiousData && (Boolean(data.confirmation) === false)) {
        return {
            status: 409,
            type: 'REQUIRES_CONFIRMATION',
            message: `Este número de telefone: ${data.telefone}, 
                já está registrado. Deseja prosseguir assim mesmo?`
        };
    }

    if(Boolean(data.confirmation)) {
        return {
            status: 201,
            message: `Dados duplicados criados com sucesso`,
            type: "ALLOWED_BY_USER"
        }
    }
    return true;// Tudo de acordo com a regra de negócios.
}

export async function create(data) {
    try {
        let check = await businessLogicCheck(data);
        
        if(check.status === 409) {
            return check;
        }
        
        delete data.confirmation; // A coluna confirmation não existe no banco de dados, servindo apenas aqui como confirmação.
    
        const criarCliente = await prisma.cliente.create(
            {
                data: data,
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
        let dubiousData;
        const targetId = data.id;

        delete data.id; // Deleta o id do objeto para não causar erro no Prisma.

        if(data.telefone) {
            dubiousData = await prisma.cliente.findFirst(
                {
                    where: {
                        telefone: data.telefone,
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

        if(dubiousData) {
            const newEvent = {
                status: 409,
                type: 'REQUIRES_CONFIRMATION',
                message: `Este número de telefone: ${data.telefone}, 
                    já está registrado. Deseja prosseguir assim mesmo?`
            };
        }

        const atualizarCliente = await prisma.cliente.update(
            {
                where: { 
                    id: targetId
                },
                data: data,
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
        const clienteDeletado = await prisma.cliente.delete( 
            {
                where: { id: data.id }, 
                select: clientReturns
            }
        );

        return clienteDeletado;
    } catch(error) {
        throw error;
    }
}