import express from "express";
import * as clienteControler from "../controllers/clientController.js";

const router = express.Router();

router.post("/", clienteControler.createClient);
router.get("/", clienteControler.searchClient);
router.get("/:id", clienteControler.searchClient);
router.get("/:telefone", clienteControler.searchClient);
router.get("/:nome", clienteControler.searchClient);
router.delete("/:id", clienteControler.deleteClient);
router.patch("/:id", clienteControler.updateClient);

export default router;