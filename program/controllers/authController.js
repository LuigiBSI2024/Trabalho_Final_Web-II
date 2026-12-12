import * as authService from "../services/authService.js";
import { loginSchema } from "../zodSchemas/authSchema.js";

/**
 * Controller responsável por receber a requisição de login,
 * validar o corpo com Zod e retornar o token JWT.
 */
export async function login(req, res, next) {
    try {
        const dadosValidados = loginSchema.parse(req.body);
        const resultado = await authService.login(dadosValidados);

        return res.status(200).json({
            success: true,
            message: "Autenticação realizada com sucesso.",
            ...resultado
        });
    } catch (error) {
        next(error);
    }
}
