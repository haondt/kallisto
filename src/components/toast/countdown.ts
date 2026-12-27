export class Countdown {
    #onFinish: () => void;
    #initialDurationMs: number | null = null;
    #remainingMs: number | null = null;
    #resumedAt = 0;
    #timer: ReturnType<typeof setTimeout> | undefined;
    #isFinished = false;

    constructor(onFinish: () => void) {
        this.#onFinish = onFinish;
    }

    get initialDurationMs() {
        return this.#initialDurationMs;
    }

    get isFinished() {
        return this.#isFinished;
    }

    get isRunning() {
        return this.#timer !== undefined;
    }

    start(durationMs: number) {
        this.reset();
        this.#initialDurationMs = durationMs;
        this.#remainingMs = durationMs;
        this.resume();
    }

    resume() {
        if (this.#remainingMs === null || this.#isFinished || this.isRunning) return;
        this.#resumedAt = performance.now();
        this.#timer = setTimeout(() => {
            this.#timer = undefined;
            this.#isFinished = true;
            this.#onFinish();
        }, this.#remainingMs);
    }

    pause() {
        if (this.#remainingMs === null || !this.isRunning) return;
        this.#clearTimer();
        this.#remainingMs -= performance.now() - this.#resumedAt;
    }

    reset() {
        this.#clearTimer();
        this.#initialDurationMs = null;
        this.#remainingMs = null;
        this.#isFinished = false;
    }

    #clearTimer() {
        clearTimeout(this.#timer);
        this.#timer = undefined;
    }
}
