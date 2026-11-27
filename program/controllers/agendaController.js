import * as agendaService from "../services/agendaService.js";
import { schemaAgenda } from "../zodSchemas/agendaSchema.js";
import { zodCheck } from "../middlewares/validation.js";
import { logRegister } from "../services/logRegister.js";

export async function createAgenda(req, res, next) {
    try {
        const zodValidation = zodCheck(req.body, schemaAgenda, null);
        
        if(zodValidation.success) { 
            const agenda = await agendaService.create(zodValidation.data);
            return res.status(200).json(agenda);
        }
        return res.status(zodValidation.status).json(zodValidation);
    } catch (error) {
        logRegister(error);
        
        return next(error);
    }
}

export async function deleteAgenda(req, res, next) {
    try {
        const zodValidation = zodCheck(req.body, schemaAgenda, "optional");
        
        if(zodValidation.success) {   
            const agenda = await agendaService.purge(zodValidation.data);
            return res.status(200).json(agenda);
        }
        return res.status(zodValidation.status).json(zodValidation);
    } catch (error) {
        logRegister(error);

        return next(error);
    }
}

export async function updateAgenda(req, res, next) {
    try {
        const zodValidation = zodCheck(req.body, schemaAgenda, "optional");
        
        if(zodValidation.success) {   
            const agenda = await agendaService.update(zodValidation.data);
            return res.status(200).json(agenda);
        }
        return res.status(zodValidation.status).json(zodValidation);
    } catch(error) {
        logRegister(error);

        return next(error);
    }
}

export async function searchAgenda(req, res, next) {
    try {
        const zodValidation = zodCheck(req.body, schemaAgenda, "optional");
        
        if(zodValidation.success) {   
            const agenda = await agendaService.search(zodValidation.data);
            return res.status(200).json(agenda);
        }
        return res.status(zodValidation.status).json(zodValidation);
    } catch(error) {
        logRegister(error);
        
        return next(error);
    }
}