import express from "express";
import uploadFoto from "../middlewares/uploadFoto.js";
import * as fotoController from "../controllers/fotoController.js";
import * as clienteControler from "../controllers/clientController.js";

const router = express.Router();

// Foto de perfil (PATCH: exige token ADMIN pela regra global de routes.js)
router.patch("/:id/foto", uploadFoto, fotoController.atualizarFoto("cliente"));

router.post("/", clienteControler.createCliente);
router.get("/", clienteControler.searchCliente);
router.get("/:id", clienteControler.searchCliente);
router.get("/:telefone", clienteControler.searchCliente);
router.get("/:nome", clienteControler.searchCliente);
router.delete("/:id", clienteControler.deleteCliente);
router.patch("/:id", clienteControler.updateCliente);

export default router;