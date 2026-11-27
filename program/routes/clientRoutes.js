import express from "express";
import * as clienteControler from "../controllers/clientController.js";

const router = express.Router();

router.post("/", clienteControler.createCliente);
router.get("/", clienteControler.searchCliente);
router.get("/:id", clienteControler.searchCliente);
router.get("/:telefone", clienteControler.searchCliente);
router.get("/:nome", clienteControler.searchCliente);
router.delete("/:id", clienteControler.deleteCliente);
router.patch("/:id", clienteControler.updateCliente);

export default router;