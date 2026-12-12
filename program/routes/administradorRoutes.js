import express from "express";
import * as administradorController from "../controllers/administradorController.js";
import { verificarAdmin } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Criação de administrador (pública para bootstrap inicial do sistema)
router.post("/", administradorController.createAdministrador);

// Rotas protegidas: exigem token JWT válido de um usuário privilegiado (ADMIN)
router.get("/", verificarAdmin, administradorController.searchAdministrador);
router.get("/:id", verificarAdmin, administradorController.searchAdministrador);
router.patch("/:id", verificarAdmin, administradorController.updateAdministrador);
router.delete("/:id", verificarAdmin, administradorController.deleteAdministrador);

export default router;
