import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

export async function ring(event) {
    const terminal = createInterface(
        {
            input: stdin,
            output: stdout
        }
    );

    try {
        const input = await terminal.question(
            `${event.message} \nResponda com ok ou cancele ao pressionar enter...`
        );
        
        return input.trim().toLocaleLowerCase() === 'ok';
    } catch(error) {
        throw error;
    } finally {
        terminal.close();
    }

}

export async function carrier(event, eventType) {
    if(eventType === 'REQUIRES_CONFIRMATION') {
        return await ring(event);
    }

    return 'UNKNOWN_OR_NOT_IMPLEMENTED';
}