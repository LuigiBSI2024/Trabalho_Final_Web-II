import * as z from "zod";
import { commonId } from "./idSchema.js";

export const schemaAgenda = z.object(
    {
        id: commonId,
        cliente_fk: commonId,
        funcionario_fk: commonId,
        data_horario: z.iso.datetime(),
        valor_total: z.record(z.string(), z.number().positive()),
        status: z.enum(["Em_Trabalho", "Cancelada", "Concluida", "Atrasada"]),
        descricao: z.string().max(1000, "O tamanho máximo é 1000 caracteres").optional(),
        servicos: z.array(commonId)
            .min(1, "Insira pelo menos um serviço.")
    }
);