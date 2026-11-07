import * as funcionariosService from "../services/funcionariosService.js";

export async function createFuncionario(req, res, next) {
    try {
        const funcionario = await funcionariosService.create(req.body);
        return res.status(201).json(funcionario);
    } catch (error) {
        next(error);
    }
}

export async function searchFuncionario(req, res, next) {
    try {
        const funcionarios = await funcionariosService.search({
            id: req.params.id ? Number(req.params.id) : undefined,
            nome: req.query.nome,
            especialidade: req.query.especialidade
        });

        return res.status(200).json(funcionarios);
    } catch (error) {
        next(error);
    }
}

export async function updateFuncionario(req, res, next) {
    try {
        const funcionario = await funcionariosService.update({
            ...req.body,
            id: Number(req.params.id)
        });

        return res.status(200).json(funcionario);
    } catch (error) {
        next(error);
    }
}

export async function deleteFuncionario(req, res, next) {
    try {
        const funcionario = await funcionariosService.purge({
            id: Number(req.params.id)
        });

        return res.status(200).json(funcionario);
    } catch (error) {
        next(error);
    }
}
