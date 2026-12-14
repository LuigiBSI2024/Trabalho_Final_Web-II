import express from "express";
import routes from "./routes/routes.js";
import { diretorioPerfis } from "./services/armazenamentoFoto.js";
import * as handler from "./middlewares/mainHandler.js";

const app = express();

app.use(
    express.json(
        {
            limit: "100mb"            
        }
    )
);

app.use("/api", routes);
// Fotos salvas localmente (apenas modo de teste, sem Uploadcare)
app.use("/uploads/perfis", express.static(diretorioPerfis));

app.use(handler.notFoundHandler);
app.use(handler.unknownErrorHandler);

export default app;
