import { parseTSV } from "@/utils/parser";

import { ItemRecipes } from "./item-recipe";
import raw from "./recipe-book.txt?raw";

const crafting = new Map(ItemRecipes.filter((row) => row.method === 0).map((row) => [row.recipe, row]));
export const RecipeBooks = parseTSV(raw, (row) => ({
  id: Number(row["道具编号"]),
  products: row["配方编号"].split("|").map((id) => crafting.get(Number(id))!),
}));
