import { logRegister } from "../services/logRegister.js";

export function zodCheck(data, schema, type) {
    // O argumento schema deve ser um objeto zod.
    try {
        let zodValidation;
        
        type = String(type).toUpperCase();

        if(type === "OPTIONAL") {
            zodValidation = schema.partial().parse(data);
        } 
        else {
            zodValidation = schema.parse(data);
        }
        
        return {
            success: true,
            data: zodValidation,
            status: 200
        }
    } catch(error) {
        logRegister(error);
        return {
            success: false,
            message: `O corpo de requisição não atende os críterios para ter seu dado aceito. \n\t\tCheque as regras de negócio.`,
            status: 422
        }
    } 
}