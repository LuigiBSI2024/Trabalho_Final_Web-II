/*import express from "express";
import clientRoutes from "./clientRoutes";

const router = express.Router();

router.use("/clientes", clientRoutes);

export default router;
*/



import express from "express";
import clientRoutes from "./clientRoutes";
import servicosRoutes from "./servicosRoutes";
import funcionariosRoutes from "./funcionariosRoutes";

const router = express.Router();

router.use("/clientes", clientRoutes);
router.use("/servicos", servicosRoutes);
router.use("/funcionarios", funcionariosRoutes);

export default router;
