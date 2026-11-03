/*import * as z from "zod";
import commonId from "./idSchema";

export const parseServicos = z.object(
    { 
        id: commonId,
        nome: z.string().trim().toLowerCase(),
        preco: z.number(),
        desconto: z.number().optional()
    }
)
*/

import * as z from "zod";
import { commonId } from "./idSchema";

export const parseServicos = z.object({
    id: commonId,
    nome: z.string()
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9\s]/g, "")
        .replace(/\s+/g, " ")
        .toLowerCase()
        .min(1, "O nome do serviço é obrigatório"),
    preco: z.number().nonnegative(),
    desconto: z.number().nonnegative().nullable().optional()
});
