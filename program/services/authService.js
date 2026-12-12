import { scryptSync, timingSafeEqual } from "node:crypto";
import jwt from "jsonwebtoken";
import prisma from "../configuration/prismaDatabase.js";

function verificarSenha(senhaDigitada, senhaSalva) {
    const [salt, hashOriginal] = senhaSalva.split(":");
    if (!salt || !hashOriginal) return false;

    const hashDigitadoBuffer = scryptSync(senhaDigitada, salt, 64);
    const hashOriginalBuffer = Buffer.from(hashOriginal, "hex");

    if (hashDigitadoBuffer.length !== hashOriginalBuffer.length) return false;
    return timingSafeEqual(hashDigitadoBuffer, hashOriginalBuffer);
}

export async function login({ nome, senha }) {
    const nomeNormalizado = nome.trim().toLowerCase();

    const admin = await prisma.administrador.findUnique({
        where: { nome: nomeNormalizado }
    });

    if (!admin || !verificarSenha(senha, admin.senha)) {
        const erro = new Error("Credenciais inválidas. Nome ou senha incorretos.");
        erro.statusCode = 401;
        throw erro;
    }

    const secret = process.env.JWT_SECRET || "chave_secreta_padrao_dev";

    const token = jwt.sign(
        {
            id: admin.id,
            nome: admin.nome,
            role: "ADMIN"
        },
        secret,
        { expiresIn: "2h" }
    );

    return {
        token,
        administrador: {
            id: admin.id,
            nome: admin.nome,
            nome_estabelecimento: admin.nome_estabelecimento
        }
    };
}
