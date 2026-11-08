import express from "express";
import * as agendaController from "../controllers/agendaController.js";

const router = express.Router();

router.post("/", agendaController.createAgenda);
router.get("/", agendaController.searchAgenda);
router.get("/cliente-id/:id", agendaController.searchAgenda);
router.get("/funcionario-id/:id", agendaController.searchAgenda);
router.get("/data-horario/:data", agendaController.searchAgenda);
router.delete("/:id", agendaController.deleteAgenda);
router.patch("/:id", agendaController.updateAgenda);

export default router;