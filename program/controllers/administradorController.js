import * as administradorService from "../services/administradorService.js";
import { schemaAdministrador } from "../zodSchemas/administradorSchema.js";
import { zodCheck } from "../middlewares/validation.js";
import { logRegister } from "../services/logRegister.js";

function dadosDaRequisicao(req) {
    const id = req.params.id ? { id: Number(req.params.id) } : {};
    return { ...req.query, ...req.body, ...id };
}

function handler(service, tipo) {
    return async (req, res, next) => {
        try {
            const zod = zodCheck(dadosDaRequisicao(req), schemaAdministrador, tipo);
            if (!zod.success) return res.status(zod.status).json(zod);
            return res.status(200).json(await service(zod.data));
        } catch (error) {
            logRegister(error);
            return next(error);
        }
    };
}

export const createAdministrador = handler(administradorService.create, null);
export const updateAdministrador = handler(administradorService.update, "optional");
export const searchAdministrador = handler(administradorService.search, "optional");
export const deleteAdministrador = handler(administradorService.purge, "optional");