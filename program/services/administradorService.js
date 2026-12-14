import { randomBytes, scryptSync } from "node:crypto";
import prisma from "../configuration/prismaDatabase.js";
import { Conflict } from "../exceptions/commonExceptions.js";

const adminReturns = { id: true, nome: true, nome_estabelecimento: true, foto_perfil: true };

function hashSenha(senha) {
    const salt = randomBytes(16).toString("hex");
    return `${salt}:${scryptSync(senha, salt, 64).toString("hex")}`;
}

export async function create(data) {
    const existe = await prisma.administrador.findFirst({
        where: { OR: [{ nome: data.nome }, { nome_estabelecimento: data.nome_estabelecimento }] },
        select: { id: true }
    });
    if (existe) throw new Conflict("Já existe um administrador com este nome ou estabelecimento.");

    return prisma.administrador.create({
        data: { ...data, senha: hashSenha(data.senha) },
        select: adminReturns
    });
}

export async function update(data) {
    if (!data.id) throw new Error("ID obrigatório para atualização.");
    const { id, ...resto } = data;
    if (resto.senha) resto.senha = hashSenha(resto.senha);

    return prisma.administrador.update({ where: { id }, data: resto, select: adminReturns });
}

export async function search(params = {}) {
    if (params.id) {
        const admin = await prisma.administrador.findUnique({ where: { id: params.id }, select: adminReturns });
        return admin ? [admin] : [];
    }
    const where = {};
    if (params.nome) where.nome = { contains: params.nome, mode: "insensitive" };
    if (params.nome_estabelecimento) where.nome_estabelecimento = { contains: params.nome_estabelecimento, mode: "insensitive" };

    return prisma.administrador.findMany({
        where: Object.keys(where).length ? where : undefined,
        take: 50,
        select: adminReturns
    });
}

export async function purge(data) {
    if (!data.id) throw new Error("ID obrigatório para expurgar o registro desejado");
    return prisma.administrador.delete({ where: { id: data.id }, select: adminReturns });
}