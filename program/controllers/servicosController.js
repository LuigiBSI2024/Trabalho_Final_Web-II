import * as servicosService from "../services/servicosService.js";

export async function createServico(req, res, next) {
    try {
        const servico = await servicosService.create(req.body);
        return res.status(201).json(servico);
    } catch (error) {
        next(error);
    }
}

export async function deleteServico(req, res, next) {
    try {
        const servico = await servicosService.purge({
            id: Number(req.params.id)
        });
        return res.status(200).json(servico);
    } catch (error) {
        next(error);
    }
}

export async function updateServico(req, res, next) {
    try {
        const servico = await servicosService.update({
            ...req.body,
            id: Number(req.params.id)
        });
        return res.status(200).json(servico);
    } catch (error) {
        next(error);
    }
}

export async function searchServico(req, res, next) {
    try {
        const servicos = await servicosService.search({
            id: req.params.id ? Number(req.params.id) : undefined,
            nome: req.query.nome
        });
        return res.status(200).json(servicos);
    } catch (error) {
        next(error);
    }
}
