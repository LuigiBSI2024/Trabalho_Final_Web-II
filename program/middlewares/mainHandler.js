/*export const notFoundHandler = 
    (req, res, next) => 
        {
            res.status(404).json(
                {
                    success: false,
                    message: "Rota não encontrada."
                }
            );
        };

export const unknownErrorHandler = 
    (err, req, res, next) => 
        {
            console.error("Erro capturado pelo sistema:", err.stack);

            const statusCode = err.statusCode || 500;
            
            return res.status(statusCode).json(
                {
                    success: false,
                    message: err.message || "Erro interno no servidor.",
                }
            );
        };
*/
export const notFoundHandler = (req, res, next) => {
    res.status(404).json({
        success: false,
        message: "Rota não encontrada."
    });
};

export const unknownErrorHandler = (err, req, res, next) => {
    console.error("Erro capturado pelo sistema:", err.stack);

    let statusCode = err.statusCode || 500;

    if (err.name === "ZodError") {
        statusCode = 400;
    }

    return res.status(statusCode).json({
        success: false,
        message: err.message || "Erro interno no servidor."
    });
};
