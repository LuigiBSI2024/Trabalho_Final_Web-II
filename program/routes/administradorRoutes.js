import express from "express";
import uploadFoto from "../middlewares/uploadFoto.js";
import * as fotoController from "../controllers/fotoController.js";
import * as administradorController from "../controllers/administradorController.js";
import { verificarAdmin, verificarAdminExcetoPrimeiro } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Foto de perfil (PATCH: exige token ADMIN pela regra global de routes.js)
router.patch("/:id/foto", uploadFoto, fotoController.atualizarFoto("administrador"));

// Criação: pública apenas para o primeiro administrador; depois exige token ADMIN
router.post("/", verificarAdminExcetoPrimeiro, administradorController.createAdministrador);

// Rotas protegidas: exigem token JWT válido de um usuário privilegiado (ADMIN)
router.get("/", verificarAdmin, administradorController.searchAdministrador);
router.get("/:id", verificarAdmin, administradorController.searchAdministrador);
router.patch("/:id", verificarAdmin, administradorController.updateAdministrador);
router.delete("/:id", verificarAdmin, administradorController.deleteAdministrador);

export default router;
