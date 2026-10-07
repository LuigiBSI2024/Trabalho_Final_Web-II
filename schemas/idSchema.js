import * as z from "zod";

export const commonId = z.int("O ID deve ser um número inteiro")
    .positive("O ID deve ser maior que 0")
    .max(2147483647, "O ID excede o limite máximo permitido")
    .optional();