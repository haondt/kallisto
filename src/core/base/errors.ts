/** Base for the errors Kallisto throws, so a caller can catch them apart from any other error. */
export class KallistoError extends Error {
    constructor(message: string) {
        super(message);
        this.name = new.target.name;
    }
}
