import prisma from "../configuration/prismaDatabase.js";
import { enviarFoto } from "../services/armazenamentoFoto.js";
import { parseCommonId } from "../zodSchemas/idSchema.js";
import { logRegister } from "../services/logRegister.js";

/**
 * @param {"administrador" | "cliente"} modelo - Model do Prisma que possui foto_perfil.
 */
export function atualizarFoto(modelo) {
    return async (req, res, next) => {
        try {
            const { id } = parseCommonId.parse({ id: Number(req.params.id) });

            // Confere antes de enviar, para não deixar imagem órfã no serviço.
            const existe = await prisma[modelo].findUnique({ where: { id }, select: { id: true } });
            if (!existe) {
                return res.status(404).json({ success: false, message: "Registro não encontrado." });
            }

            const foto_perfil = await enviarFoto(req.foto);
            const atualizado = await prisma[modelo].update({
                where: { id },
                data: { foto_perfil },
                select: { id: true, nome: true, foto_perfil: true }
            });

            return res.status(200).json(atualizado);
        } catch (error) {
            logRegister(error);
            return next(error);
        }
    };
}
