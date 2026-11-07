import prisma from "../configuration/prismaDatabase.js";
import { Conflict } from "../middlewares/commonExceptions.js";
import * as servicoSchema from "../zodSchemas/servicosSchema.js";
import { parseCommonId } from "../zodSchemas/idSchema.js";

const serviceReturns = {
    id: true,
    nome: true,
    preco: true,
    desconto: true
};

export async function create(data) {
    const zodValidation = servicoSchema.parseServicos.parse(data);

    const doesExist = await prisma.servico.findFirst({
        where: {
            nome: zodValidation.nome
        },
        select: {
            id: true
        }
    });

    if (doesExist) {
        throw new Conflict(`Este serviço: ${zodValidation.nome}, já está registrado.`);
    }

    return await prisma.servico.create({
        data: zodValidation,
        select: serviceReturns
    });
}

export async function search(params = {}) {
    if (params.id) {
        const parsedId = parseCommonId.parse({ id: Number(params.id) });

        const servico = await prisma.servico.findUnique({
            where: {
                id: parsedId.id
            },
            select: serviceReturns
        });

        return servico ? [servico] : [];
    }

    const searchValues = {};

    if (params.nome) {
        searchValues.nome = {
            contains: String(params.nome).trim(),
            mode: "insensitive"
        };
    }

    return await prisma.servico.findMany({
        where: Object.keys(searchValues).length > 0 ? searchValues : undefined,
        take: 50,
        select: serviceReturns
    });
}

export async function update(data) {
    if (!data.id) {
        throw new Error("ID obrigatório para atualização.");
    }

    const zodValidation = servicoSchema.parseServicos.partial().parse(data);
    const targetId = zodValidation.id;

    delete zodValidation.id;

    if (zodValidation.nome) {
        const doesExist = await prisma.servico.findFirst({
            where: {
                nome: zodValidation.nome,
                NOT: {
                    id: targetId
                }
            },
            select: {
                id: true
            }
        });

        if (doesExist) {
            throw new Conflict(`Este serviço: ${zodValidation.nome}, já está registrado.`);
        }
    }

    return await prisma.servico.update({
        where: {
            id: targetId
        },
        data: zodValidation,
        select: serviceReturns
    });
}

export async function purge(data) {
    if (!data.id) {
        throw new Error("ID obrigatório para excluir o serviço.");
    }

    const parsedId = parseCommonId.parse({
        id: Number(data.id)
    });

    return await prisma.servico.delete({
        where: {
            id: parsedId.id
        },
        select: serviceReturns
    });
}
