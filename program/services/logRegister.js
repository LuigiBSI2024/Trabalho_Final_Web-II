import path from "path";
import fs from "fs";

export function logRegister(error) {
    const logMessage = `[${new Date().toISOString()}] ${error.stack || error}\n\n`; // Formatando o registro de erro antes de inserí-lo.
    const dirPath = path.join(process.cwd(), "logs");
    
    try {
        if(!fs.existsSync(dirPath)) {
            fs.mkdirSync(dirPath, {recursive: true}); // Cria os diretórios recursivamente, se não existirem.
        }

        const files = fs.readdirSync(dirPath);
        const errorFilesCount = files.filter(f => f.startsWith("error")).length + 1; // Lê qualquer arquivo que começa com um erro e retorna a quantidade, se houver 0 retorna 1, pois 0 + 1 = 1.
        const fileName = `error${errorFilesCount}.txt`;
        const destinyPath = path.join(dirPath, fileName);

        fs.appendFileSync(destinyPath, logMessage, "utf8"); // Cria o arquivo de erro.
    } catch (fileError) {
        console.error("Não foi possível criar um arquivo de log: ", fileError);
        console.error(error);
    }
}