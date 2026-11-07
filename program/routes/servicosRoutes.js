
import express from "express";
import * as servicosController from "../controllers/servicosController.js";

const router = express.Router();

router.post("/", servicosController.createServico);
router.get("/", servicosController.searchServico);
router.get("/:id", servicosController.searchServico);
router.patch("/:id", servicosController.updateServico);
router.delete("/:id", servicosController.deleteServico);

export default router;
