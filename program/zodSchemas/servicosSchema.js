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
import { commonId } from "./idSchema.js";

const nomeServico = z.string()
    .trim()
    .transform(nome => nome
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9\s]/g, "")
        .replace(/\s+/g, " ")
        .toLowerCase()
    )
    .pipe(z.string().min(1, "O nome do serviço é obrigatório"));

export const parseServicos = z.object({
    id: commonId,
    nome: nomeServico,
    preco: z.number().nonnegative("O preço não pode ser negativo"),
    desconto: z.number().nonnegative("O desconto não pode ser negativo").nullable().optional()
});

