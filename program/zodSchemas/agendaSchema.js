import * as z from "zod";
import commonId from "./idSchema.js";

export const parseAgenda = z.object( 
    {
        id: commonId,
        cliente_fk: commonId,
        funcionario_fk: commonId,
        data_horario: z.iso.datetime(),
        valor_total: z.number(),
        status: z.enum( ["Em_Trabalho", "Cancelada", "Concluida", "Atrasada"] ),
        descricao: z.string().optional()
    }
)