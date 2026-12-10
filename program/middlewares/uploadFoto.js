
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const nomeArquivo = fileURLToPath(import.meta.url);
const diretorioAtual = path.dirname(nomeArquivo);

const diretorioUploads = path.resolve(
    diretorioAtual,
    "../uploads/perfis"
);

if (!fs.existsSync(diretorioUploads)) {
    fs.mkdirSync(diretorioUploads, { recursive: true });
}

const armazenamento = multer.diskStorage({
    destination: (req, file, callback) => {
        callback(null, diretorioUploads);
    },

    filename: (req, file, callback) => {
        const extensao = path.extname(file.originalname).toLowerCase();
        const nomeUnico = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extensao}`;

        callback(null, nomeUnico);
    }
});

function validarImagem(req, file, callback) {
    const formatosPermitidos = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (formatosPermitidos.includes(file.mimetype)) {
        return callback(null, true);
    }

    callback(new Error("Formato inválido. Envie uma imagem JPEG, PNG ou WEBP."));
}

const uploadFoto = multer({
    storage: armazenamento,
    fileFilter: validarImagem,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

export default uploadFoto;
