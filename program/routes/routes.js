import express from "express";
import clientRoutes from "./clientRoutes.js";
import servicosRoutes from "./servicosRoutes.js";
import funcionariosRoutes from "./funcionariosRoutes.js";
import agendaRoutes from "./agendaRoutes.js";
import administradorRoutes from "./administradorRoutes.js";
import authRoutes from "./authRoutes.js";
import { verificarAdmin } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Toda alteração ou exclusão, em qualquer recurso, exige permissão de administrador.
const metodosProtegidos = new Set(["PUT", "PATCH", "DELETE"]);

router.use((req, res, next) =>
    metodosProtegidos.has(req.method) ? verificarAdmin(req, res, next) : next()
);

router.use("/auth", authRoutes);
router.use("/clientes", clientRoutes);
router.use("/servicos", servicosRoutes);
router.use("/funcionarios", funcionariosRoutes);
router.use("/agendas", agendaRoutes);
router.use("/administradores", administradorRoutes);

export default router;
