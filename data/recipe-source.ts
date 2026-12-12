import { parseTSV } from "@/utils/parser";

import { ItemRecipes } from "./item-recipe";
import { RecipeBooks } from "./recipe-book";
import raw from "./recipe-source.txt?raw";

const rows = parseTSV(raw, (row) => {
  const method = row["方式"];
  const target = Number(row["关联编号"]);
  const detail = row["条件"];
  let href = "";
  if (target) href = method === "城镇心愿" ? `/wishes#wish-${target}` : `/i/${target}`;
  if (method === "随机收藏物品") href = "/water-rewards#collection";
  return { number: Number(row["配方"]), method, detail, href };
});
const sources = Map.groupBy(rows, (row) => row.number);

export const RecipeSources = new Map<number, { method: string; detail: string; href: string }[]>();
const crafting = ItemRecipes.filter((row) => row.method === 0 && row.recipe !== undefined);
const books = new Set(RecipeBooks.flatMap((book) => book.products));
export const RecipeEntries = [
  ...RecipeBooks,
  ...crafting
    .filter((row) => !books.has(row) && sources.has(row.recipe!))
    .map((row) => ({ id: row.item, products: [row] })),
];

for (const { id, products } of [...RecipeEntries, ...crafting.map((row) => ({ id: row.item, products: [row] }))]) {
  const entries = RecipeSources.get(id) ?? [];
  for (const product of products) {
    for (const { method, detail, href } of sources.get(product.recipe!) ?? []) {
      if (href !== `/i/${id}` && !entries.some((entry) => entry.method === method && entry.detail === detail)) {
        entries.push({ method, detail, href });
      }
    }
  }
  if (entries.length) RecipeSources.set(id, entries);
}
