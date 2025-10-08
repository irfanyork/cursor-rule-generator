/**
 * Cache utility class for storing and retrieving data using VS Code's global state
 */
class Cache {
    constructor(context) {
        this.context = context;
    }

    /**
     * Store data in the cache
     * @param {string} key - The cache key
     * @param {any} data - The data to store
     */
    set(key, data) {
        this.context.globalState.update(key, data);
    }

    /**
     * Retrieve data from the cache
     * @param {string} key - The cache key
     * @returns {any|null} The cached data or null if not found
     */
    get(key) {
        return this.context.globalState.get(key) || null;
    }
}

module.exports = { Cache };
