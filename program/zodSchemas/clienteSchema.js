import * as z from "zod";
import { commonId } from "./idSchema.js";

export const parseCliente = z.object(
    {
        id: commonId,
        nome: z.string().trim().toLowerCase(),
        telefone: z.string().trim().regex(
            /^\(?\d{2}\)?\s?(?:[2-5]\d{3}|9\d{4})-?\d{4}$/,
            "Telefone inválido. Insira um número fixo ou celular com DDD."
        )
    }
)