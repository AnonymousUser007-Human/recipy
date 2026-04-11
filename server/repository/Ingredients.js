import BetterSqlite3 from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ingredients = (async () => {
  const dbPath = path.join(__dirname, "../database/recipy.sqlite");
  const db = new BetterSqlite3(dbPath);
  const ingredientsRows = db.prepare("SELECT * FROM ingredients").all();
  console.log(ingredientsRows);
})();

export default ingredients;
