import * as agendaService from "../services/agendaService.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const nomeDesteArquivo = fileURLToPath(import.meta.url);
const nomeDoDiretorioDesteArquivo = path.dirname(nomeDesteArquivo);

export async function createAgenda(req, res, next) {
    try {
        const agenda = await agendaService.create(req.body);
        return res.status(201).json(agenda);
    } catch (error) {
        const logMessage = `[${new Date().toISOString()}] ${error.stack || error}\n\n`; // Formatando o registro de erro antes de inserí-lo.
        
        try {
            const logPath = path.join(nomeDoDiretorioDesteArquivo, "error.txt"); // Define o local, nome e o formato do arquivo de erro.
            fs.appendFileSync(logPath, logMessage, "utf8"); // Cria o arquivo de erro.
        } catch (fileError) {
            console.error("Não foi possível criar um arquivo de log: ", fileError);
        }
        
        next(error);
    }
}

export async function deleteAgenda(req, res, next) {
    try {
        const agenda = await agendaService.purge(req.body);
        return res.status(201).json(agenda);
    } catch (error) {
        const logMessage = `[${new Date().toISOString()}] ${error.stack || error}\n\n`; // Formatando o registro de erro antes de inserí-lo.
        
        try {
            const logPath = path.join(nomeDoDiretorioDesteArquivo, "error.txt"); // Define o local, nome e o formato do arquivo de erro.
            fs.appendFileSync(logPath, logMessage, "utf8"); // Cria o arquivo de erro.
        } catch (fileError) {
            console.error("Não foi possível criar um arquivo de log: ", fileError);
        }
        next(error);
    }
}

export async function updateAgenda(req, res, next) {
    try {
        const agenda = await agendaService.update(req.body);
        return res.status(201).json(agenda);
    } catch(error) {
        const logMessage = `[${new Date().toISOString()}] ${error.stack || error}\n\n`; // Formatando o registro de erro antes de inserí-lo.
        
        try {
            const logPath = path.join(nomeDoDiretorioDesteArquivo, "error.txt"); // Define o local, nome e o formato do arquivo de erro.
            fs.appendFileSync(logPath, logMessage, "utf8"); // Cria o arquivo de erro.
        } catch (fileError) {
            console.error("Não foi possível criar um arquivo de log: ", fileError);
        }
        next(error);
    }
}

export async function searchAgenda(req, res, next) {
    try {
        const agenda = await agendaService.search(req.body);
        return res.status(201).json(agenda);
    } catch(error) {
        const logMessage = `[${new Date().toISOString()}] ${error.stack || error}\n\n`; // Formatando o registro de erro antes de inserí-lo.
        
        try {
            const logPath = path.join(nomeDoDiretorioDesteArquivo, "error.txt"); // Define o local, nome e o formato do arquivo de erro.
            fs.appendFileSync(logPath, logMessage, "utf8"); // Cria o arquivo de erro.
        } catch (fileError) {
            console.error("Não foi possível criar um arquivo de log: ", fileError);
        }
        next(error);
    }
}
