import express from "express";
import clientRoutes from "./clientRoutes";

const router = express.Router();

router.use("/clientes", clientRoutes);

export default router;