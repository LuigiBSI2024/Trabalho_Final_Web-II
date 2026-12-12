import jwt from "jsonwebtoken";

/**
 * Middleware de Autenticação e Autorização (Privilégio de Administrador).
 *
 * Fluxo de verificação:
 * 1. Verifica se o cabeçalho 'Authorization' foi enviado no formato 'Bearer <token>'.
 * 2. Valida a assinatura e a validade do token JWT.
 * 3. Confirma se o payload do token possui o privilégio 'ADMIN'.
 * 4. Anexa os dados do usuário autenticado em 'req.user' e libera a requisição.
 */
export function verificarAdmin(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Acesso negado. Token de autenticação não fornecido."
        });
    }

    const token = authHeader.split(" ")[1];
    const secret = process.env.JWT_SECRET || "chave_secreta_padrao_dev";

    try {
        const decoded = jwt.verify(token, secret);

        // Prova de privilégio: apenas usuários com role 'ADMIN' podem prosseguir
        if (decoded.role !== "ADMIN") {
            return res.status(403).json({
                success: false,
                message: "Acesso proibido. Privilégio de administrador necessário."
            });
        }

        req.user = decoded;
        return next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Token inválido ou expirado."
        });
    }
}
