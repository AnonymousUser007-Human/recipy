import Ingredient from "../model/Ingredient.js";

const ingredient = new Ingredient()

export function registerIngredientRoutes(app) {
     app.get("/api/ingredient", async (req, res) => {
          await ingredient.init()
          const ingredients = await ingredient.getAll()
          res.status(200).json(ingredients)
     })
}