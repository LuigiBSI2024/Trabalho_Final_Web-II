import jwt from "jsonwebtoken";
import prisma from "../../configuration/prismaDatabase.js";

export async function limparBanco() {
    await prisma.$executeRawUnsafe(
        'TRUNCATE TABLE "Cliente", "Funcionario", "Servico", "Agenda", "Administrador" RESTART IDENTITY CASCADE;'
    );
}

export function tokenDe(role = "ADMIN", opcoes = { expiresIn: "1h" }) {
    return jwt.sign({ id: 1, nome: "teste", role }, process.env.JWT_SECRET, opcoes);
}

export const comoAdmin = () => ({ Authorization: `Bearer ${tokenDe()}` });

/** Cria um serviço, um funcionário e um cliente direto no banco. */
export async function criarBase() {
    const servico = await prisma.servico.create({ data: { nome: "corte", preco: 50 } });
    const funcionario = await prisma.funcionario.create({
        data: {
            nome: "joao", especialidade: "Corte",
            horario_iniciado: new Date("2026-10-10T08:00:00Z"),
            horario_finalizado: new Date("2026-10-10T18:00:00Z"),
            servicos: { connect: { id: servico.id } }
        }
    });
    const cliente = await prisma.cliente.create({ data: { nome: "maria", telefone: "(38)99108-9663" } });
    return { servico, funcionario, cliente };
}

export function novaAgenda({ cliente, funcionario, servico }, extra = {}) {
    return {
        cliente_fk: cliente.id,
        funcionario_fk: funcionario.id,
        data_horario: "2026-10-10T10:00:00Z",
        status: "Em_Trabalho",
        valor_total: { corte: 50 },
        servicos: [servico.id],
        ...extra
    };
}
