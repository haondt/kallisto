export class PriorityQueue<T> {
    #items: T[] = [];
    readonly #comesBefore: (first: T, second: T) => boolean;

    constructor(comesBefore: (first: T, second: T) => boolean) {
        this.#comesBefore = comesBefore;
    }

    push(item: T) {
        this.#items.push(item);
        this.#moveUp(this.#items.length - 1);
    }

    get size() {
        return this.#items.length;
    }

    pop(): T | undefined {
        const [first] = this.#items;
        const last = this.#items.pop();
        if (this.#items.length > 0 && last !== undefined) {
            this.#items[0] = last;
            this.#moveDown(0);
        }
        return first;
    }

    #isBefore(first: number, second: number) {
        return this.#comesBefore(this.#items[first] as T, this.#items[second] as T);
    }

    #swap(first: number, second: number) {
        [this.#items[first], this.#items[second]] = [this.#items[second] as T, this.#items[first] as T];
    }

    #moveUp(index: number) {
        for (let parent = (index - 1) >> 1; index > 0 && this.#isBefore(index, parent); parent = (index - 1) >> 1) {
            this.#swap(index, parent);
            index = parent;
        }
    }

    #moveDown(index: number) {
        while (true) {
            const left = 2 * index + 1;
            const right = left + 1;
            let earliest = index;
            if (left < this.#items.length && this.#isBefore(left, earliest)) earliest = left;
            if (right < this.#items.length && this.#isBefore(right, earliest)) earliest = right;
            if (earliest === index) return;
            this.#swap(index, earliest);
            index = earliest;
        }
    }
}
