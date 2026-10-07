import * as z from "zod";
import commonId from "./idSchema";

export const parseServicos = z.object(
    { 
        id: commonId,
        nome: z.string().trim().toLowerCase(),
        preco: z.number(),
        desconto: z.number().optional()
    }
)