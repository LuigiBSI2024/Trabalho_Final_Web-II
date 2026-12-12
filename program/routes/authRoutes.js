import express from "express";
import * as authController from "../controllers/authController.js";

const router = express.Router();

// Rota pública para autenticar um administrador e obter o token JWT
router.post("/login", authController.login);

export default router;
