import * as z from "zod";
import commonId from "./idSchema.js";

export const parseAdministrador = z.object(
    {
        id: commonId,
        nome: z.string().trim().toLowerCase(),
        nome_estabelecimento: z.string().trim().toLowerCase(),
        senha: z.string()
    }
)