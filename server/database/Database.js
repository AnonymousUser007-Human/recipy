import BetterSqlite3 from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Matches sqlite3 / node-sqlite `all|get|run(sql, ...rest)` calling patterns:
 * - all(sql)
 * - all(sql, [a, b])
 * - all(sql, [a, b], callback)
 * - run(sql, callback)
 *
 * The `sqlite` npm package is built for sqlite3's callback API; better-sqlite3
 * uses a different constructor — so we wrap it instead of using `open({ driver })`.
 */
function splitArgs(rest) {
  let params = [];
  let callback = null;
  if (rest.length === 0) return { params, callback };
  const last = rest[rest.length - 1];
  if (typeof last === "function") {
    callback = last;
    rest = rest.slice(0, -1);
  }
  if (rest.length === 0) return { params, callback };
  if (rest.length === 1 && Array.isArray(rest[0])) {
    params = rest[0];
  } else {
    params = rest;
  }
  return { params, callback };
}

function createAsyncApi(native) {
  const runStatement = (method, sql, rest) => {
    return new Promise((resolve, reject) => {
      const { params, callback } = splitArgs(rest);
      try {
        const stmt = native.prepare(sql);
        let result;
        if (method === "all") {
          result = params.length ? stmt.all(...params) : stmt.all();
        } else if (method === "get") {
          result = params.length ? stmt.get(...params) : stmt.get();
        } else if (method === "run") {
          result = params.length ? stmt.run(...params) : stmt.run();
        }
        if (callback) callback(null, result);
        resolve(result);
      } catch (err) {
        if (callback) callback(err);
        reject(err);
      }
    });
  };

  return {
    all(sql, ...rest) {
      return runStatement("all", sql, rest);
    },
    get(sql, ...rest) {
      return runStatement("get", sql, rest);
    },
    run(sql, ...rest) {
      return runStatement("run", sql, rest);
    },
    exec(sql) {
      return Promise.resolve(native.exec(sql));
    },
  };
}

class Database {
  constructor() {
    this.db = null;
    this._native = null;
  }

  async connect() {
    try {
      const dbPath = path.join(__dirname, "..", "database.db");
      this._native = new BetterSqlite3(dbPath);
      this.db = createAsyncApi(this._native);
      console.log(`Connected to the db`);
    } catch (error) {
      console.error(`Error lors de opening the db ${error}`);
      throw error;
    }
  }

  async close() {
    if (this._native) {
      this._native.close();
      this._native = null;
      this.db = null;
      console.log(`Connection closed`);
    }
  }
}

export default Database;
