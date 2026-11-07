
import express from "express";
import * as funcionariosController from "../controllers/funcionariosController.js";

const router = express.Router();

router.post("/", funcionariosController.createFuncionario);
router.get("/", funcionariosController.searchFuncionario);
router.get("/:id", funcionariosController.searchFuncionario);
router.patch("/:id", funcionariosController.updateFuncionario);
router.delete("/:id", funcionariosController.deleteFuncionario);

export default router;
