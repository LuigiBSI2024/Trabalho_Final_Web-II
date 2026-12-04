import * as z from "zod";
import { commonId } from "./idSchema.js";

export const schemaAdministrador = z.object({
    id: commonId,
    nome: z.string().trim().min(1, "O nome é obrigatório").max(150).toLowerCase(),
    nome_estabelecimento: z.string().trim().min(1, "O nome do estabelecimento é obrigatório").max(150).toLowerCase(),
    senha: z.string().min(8, "A senha deve ter ao menos 8 caracteres").max(100)
});