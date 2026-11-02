import * as fs from "node:fs/promises";
import dotenv from "dotenv";
// Cuidado, pode perder as credencias.
export async function start() {
    try {
        const testWarning = `DATABASE_URL=\"${process.env.DATABASE_URL}\"\nTESTING=\"YES\"\nNODE_ENV=\"production\"`;
        await fs.writeFile('secrets.env', testWarning);
    
    } catch(error) {
        console.error(error);
        throw error;
    }
}

// Cuidado, pode perder as credencias.
export async function end() {
    try {
        const testWarning = `DATABASE_URL=\"${process.env.DATABASE_URL}\"\nTESTING=\"NO\"\nNODE_ENV=\"production\"`;
        await fs.writeFile('secrets.env', testWarning);
    
    } catch(error) {
        console.error(error);
        throw error;
    }
}
