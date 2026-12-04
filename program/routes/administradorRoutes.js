import express from "express";
import * as administradorController from "../controllers/administradorController.js";

const router = express.Router();

router.post("/", administradorController.createAdministrador);
router.get("/", administradorController.searchAdministrador);
router.get("/:id", administradorController.searchAdministrador);
router.patch("/:id", administradorController.updateAdministrador);
router.delete("/:id", administradorController.deleteAdministrador);

export default router;