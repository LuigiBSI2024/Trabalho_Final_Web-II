
import prisma from "../configuration/prismaDatabase.js";
import { Conflict } from "../middlewares/commonExceptions.js";
import * as funcionarioSchema from "../zodSchemas/funcionariosSchema.js";
import { parseCommonId } from "../zodSchemas/idSchema.js";

const funcionarioReturns = {
    id: true,
    nome: true,
    especialidade: true,
    horario_iniciado: true,
    horario_finalizado: true,
    servicos: {
        select: {
            id: true,
            nome: true
        }
    }
};

function prepararDados(data) {
    const dados = { ...data };

    if (dados.horario_iniciado) {
        dados.horario_iniciado = new Date(dados.horario_iniciado);
    }

    if (dados.horario_finalizado) {
        dados.horario_finalizado = new Date(dados.horario_finalizado);
    }

    if (dados.servicos) {
        dados.servicos = {
            connect: dados.servicos.map(id => ({ id }))
        };
    }

    return dados;
}

export async function create(data) {
    const dados = { ...data };

    if (!Array.isArray(dados.servicos) || dados.servicos.length === 0) {
        throw new Error("O funcionário deve estar associado a pelo menos um serviço.");
    }

    const zodValidation = funcionarioSchema.parseFuncionarios.parse(dados);

    const funcionarioExistente = await prisma.funcionario.findFirst({
        where: {
            nome: zodValidation.nome
        },
        select: {
            id: true
        }
    });

    if (funcionarioExistente) {
        throw new Conflict(`Este funcionário: ${zodValidation.nome}, já está registrado.`);
    }

    const dadosPrisma = prepararDados(zodValidation);

    return await prisma.funcionario.create({
        data: dadosPrisma,
        select: funcionarioReturns
    });
}

export async function search(params = {}) {
    if (params.id) {
        const parsedId = parseCommonId.parse({
            id: Number(params.id)
        });

        const funcionario = await prisma.funcionario.findUnique({
            where: {
                id: parsedId.id
            },
            select: funcionarioReturns
        });

        return funcionario ? [funcionario] : [];
    }

    const searchValues = {};

    if (params.nome) {
        searchValues.nome = {
            contains: String(params.nome).trim(),
            mode: "insensitive"
        };
    }

    if (params.especialidade) {
        searchValues.especialidade = {
            contains: String(params.especialidade).trim(),
            mode: "insensitive"
        };
    }

    return await prisma.funcionario.findMany({
        where: Object.keys(searchValues).length > 0 ? searchValues : undefined,
        take: 50,
        select: funcionarioReturns
    });
}

export async function update(data) {
    if (!data.id) {
        throw new Error("ID obrigatório para atualização.");
    }

    const dados = { ...data };

    const parsedId = parseCommonId.parse({
        id: Number(dados.id)
    });

    dados.id = parsedId.id;

    const zodValidation = funcionarioSchema.parseFuncionarios.partial().parse(dados);
    const targetId = zodValidation.id;

    delete zodValidation.id;

    if (zodValidation.servicos && zodValidation.servicos.length === 0) {
        throw new Error("O funcionário deve estar associado a pelo menos um serviço.");
    }

    if (zodValidation.nome) {
        const funcionarioExistente = await prisma.funcionario.findFirst({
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

        if (funcionarioExistente) {
            throw new Conflict(`Este funcionário: ${zodValidation.nome}, já está registrado.`);
        }
    }

    const dadosPrisma = prepararDados(zodValidation);

    return await prisma.funcionario.update({
        where: {
            id: targetId
        },
        data: dadosPrisma,
        select: funcionarioReturns
    });
}

export async function purge(data) {
    if (!data.id) {
        throw new Error("ID obrigatório para excluir o funcionário.");
    }

    const parsedId = parseCommonId.parse({
        id: Number(data.id)
    });

    return await prisma.funcionario.delete({
        where: {
            id: parsedId.id
        },
        select: funcionarioReturns
    });
}
