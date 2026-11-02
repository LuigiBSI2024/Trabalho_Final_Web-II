import express from "express";
import routes from "./routes/routes.js";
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

app.use(handler.notFoundHandler);
app.use(handler.unknownErrorHandler);

export default app;
