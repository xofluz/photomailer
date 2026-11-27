/**
 * @template T
 * @typedef {{hasNext(): boolean, next(): T}} Iter
 */

/**
 * @template T
 * @param {Iter<T>} iter
 * @return {Generator<T>}
 */
function* iterate(iter) {
    while (iter.hasNext()) {
        yield iter.next();
    }
}


/**
 * @template T
 * @param {Iter<T>} iter
 * @return {readonly T[]}
 */
function immutableArray(iter) {
    return Object.freeze(Array.from(iterate(iter)));
}
