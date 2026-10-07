import * as z from "zod";
import commonId from "./idSchema";

export const parseFuncionarios = z.object(
    {
        id: commonId,
        nome: z.string().trim().toLowerCase(),
        especialidade: z.string(),
        horario_iniciado: z.iso.datetime(),
        horario_finalizado: z.iso.datetime()
    }
)