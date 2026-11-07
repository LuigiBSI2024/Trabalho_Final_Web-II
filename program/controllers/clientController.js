import * as clientService from "../services/clientService.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const nomeDesteArquivo = fileURLToPath(import.meta.url);
const nomeDoDiretorioDesteArquivo = path.dirname(nomeDesteArquivo);

export async function createClient(req, res, next) {
    try {
        const cliente = await clientService.create(req.body);
        return res.status(201).json(cliente);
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

export async function deleteClient(req, res, next) {
    try {
        const cliente = await clientService.purge(req.body);
        return res.status(201).json(cliente);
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

export async function updateClient(req, res, next) {
    try {
        const cliente = await clientService.update(req.body);
        return res.status(201).json(cliente);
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

export async function searchClient(req, res, next) {
    try {
        const cliente = await clientService.search(req.body);
        return res.status(201).json(cliente);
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
