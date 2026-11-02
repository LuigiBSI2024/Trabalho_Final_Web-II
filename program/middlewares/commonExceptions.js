export class Conflict extends Error {
    constructor(message = "Ocorreu um Conflito") {
        super(message);
        this.name = "ConflictError";
    }
}

