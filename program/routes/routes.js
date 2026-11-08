/*import express from "express";
import clientRoutes from "./clientRoutes";

const router = express.Router();

router.use("/clientes", clientRoutes);

export default router;
*/



import express from "express";
import clientRoutes from "./clientRoutes.js";
import servicosRoutes from "./servicosRoutes.js";
import funcionariosRoutes from "./funcionariosRoutes.js";
import agendaRoutes from "./agendaRoutes.js";

const router = express.Router();

router.use("/clientes", clientRoutes);
router.use("/servicos", servicosRoutes);
router.use("/funcionarios", funcionariosRoutes);
router.use("/agendas", agendaRoutes);

export default router;
