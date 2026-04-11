import Database from "better-sqlite3";

const dbname = "./database/database.db";

const db = new Database(dbname);
console.log("Database on ", dbname);

db.exec(`CREATE TABLE ingredients(
     id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
     name TEXT UNIQUE NOT NULL
)`);

db.close();
console.log("Database closed");
