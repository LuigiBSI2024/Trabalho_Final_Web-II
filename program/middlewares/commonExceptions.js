/*export class Conflict extends Error {
    constructor(message = "Ocorreu um Conflito") {
        super(message);
        this.name = "ConflictError";
    }
}
*/
export class Conflict extends Error {
    constructor(message = "Ocorreu um Conflito") {
        super(message);
        this.name = "ConflictError";
        this.statusCode = 409;
    }
}

