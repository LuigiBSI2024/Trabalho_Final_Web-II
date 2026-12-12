import { z } from "zod";

/**
 * Schema de validação para a requisição de login do Administrador.
 * Garante que 'nome' e 'senha' sejam enviados como strings não vazias.
 */
export const loginSchema = z.object({
    nome: z.string().min(1, "O nome do administrador é obrigatório."),
    senha: z.string().min(1, "A senha é obrigatória.")
});
