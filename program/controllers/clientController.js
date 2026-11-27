import * as clienteService from "../services/clientService.js";
import { schemaCliente } from "../zodSchemas/clienteSchema.js";
import { zodCheck } from "../middlewares/validation.js";
import { logRegister } from "../services/logRegister.js";

export async function createCliente(req, res, next) {
    try {
        const zodValidation = zodCheck(req.body, schemaCliente, null);
        
        if(zodValidation.success) { 
            const cliente = await clienteService.create(zodValidation.data);
            return res.status(200).json(cliente);
        }
        return res.status(zodValidation.status).json(zodValidation);
    } catch (error) {
        logRegister(error);
        
        return next(error);
    }
}

export async function deleteCliente(req, res, next) {
    try {
        const zodValidation = zodCheck(req.body, schemaCliente, "optional");
        
        if(zodValidation.success) {   
            const cliente = await clienteService.purge(zodValidation.data);
            return res.status(200).json(cliente);
        }
        return res.status(zodValidation.status).json(zodValidation);
    } catch (error) {
        logRegister(error);

        return next(error);
    }
}

export async function updateCliente(req, res, next) {
    try {
        const zodValidation = zodCheck(req.body, schemaCliente, "optional");
        
        if(zodValidation.success) {   
            const cliente = await clienteService.update(zodValidation.data);
            return res.status(200).json(cliente);
        }
        return res.status(zodValidation.status).json(zodValidation);
    } catch(error) {
        logRegister(error);

        return next(error);
    }
}

export async function searchCliente(req, res, next) {
    try {
        const zodValidation = zodCheck(req.body, schemaCliente, "optional");
        
        if(zodValidation.success) {   
            const cliente = await clienteService.search(zodValidation.data);
            return res.status(200).json(cliente);
        }
        return res.status(zodValidation.status).json(zodValidation);
    } catch(error) {
        logRegister(error);
        
        return next(error);
    }
}