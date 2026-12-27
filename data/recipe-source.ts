import { parseTSV } from "@/utils/parser";

import { ItemRecipes } from "./item-recipe";
import { RecipeBooks } from "./recipe-book";
import raw from "./recipe-source.txt?raw";

const rows = parseTSV(raw, (row) => {
  const method = row["方式"];
  const target = Number(row["关联编号"]);
  const detail = row["条件"];
  const options = row["任选道具"] ? row["任选道具"].split("|").map(Number) : [];
  let href = "";
  if (target) href = method === "城镇心愿" ? `/wishes#wish-${target}` : `/i/${target}`;
  if (method === "随机收藏物品") href = "/water-rewards#collection";
  if (method === "遗失物鉴定") href = `/appraisals#appraisal-${target}`;
  return { number: Number(row["配方"]), method, detail, href, options, target };
});
const sources = Map.groupBy(rows, (row) => row.number);

type RecipeSource = Pick<(typeof rows)[number], "method" | "detail" | "href" | "options">;
export const RecipeSources = new Map<number, RecipeSource[]>();
const crafting = ItemRecipes.filter((row) => row.method === 0 && row.recipe !== undefined);
export const InspirationRecipes = new Map<number, number>();
export const AppraisalRecipes: { source: number; results: number[]; product: number }[] = [];
for (const { number, method, target, options } of rows) {
  if (!options.length) continue;
  const product = crafting.find((row) => row.recipe === number)!.item;
  if (method === "遗失物鉴定") AppraisalRecipes.push({ source: target, results: options, product });
  if (method === "取得物品后灵光一闪") {
    for (const id of options) InspirationRecipes.set(id, product);
  }
}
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
    for (const { method, detail, href, options } of sources.get(product.recipe!) ?? []) {
      if (href !== `/i/${id}` && !entries.some((entry) => entry.method === method && entry.detail === detail)) {
        entries.push({ method, detail, href, options });
      }
    }
  }
  if (entries.length) RecipeSources.set(id, entries);
}
