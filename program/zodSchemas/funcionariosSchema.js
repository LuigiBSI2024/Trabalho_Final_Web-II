/*import * as z from "zod";
import commonId from "./idSchema";

export const parseFuncionarios = z.object(
    {
        id: commonId,
        nome: z.string().trim().toLowerCase(),
        especialidade: z.string(),
        horario_iniciado: z.iso.datetime(),
        horario_finalizado: z.iso.datetime()
    }
)*/

import * as z from "zod";
import { commonId } from "./idSchema";

export const parseFuncionarios = z.object({
    id: commonId,
    nome: z.string()
        .trim()
        .min(1, "O nome do funcionário é obrigatório")
        .toLowerCase(),
    especialidade: z.string()
        .trim()
        .min(1, "A especialidade do funcionário é obrigatória"),
    horario_iniciado: z.iso.datetime(),
    horario_finalizado: z.iso.datetime()
});
