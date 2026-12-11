import { parseTSV } from "@/utils/parser";

import raw from "./item-recipe.txt?raw";

export const ItemRecipes = parseTSV(raw, (row) => ({
  item: Number(row["道具编号"]),
  method: Number(row["方式"]),
  recipe: row["配方编号"] ? Number(row["配方编号"]) : undefined,
  quantity: Number(row["产出数量"]),
  materials: row["材料"].split("|").map((pair) => {
    const [id, count] = pair.split(",").map(Number);
    return { id, count };
  }),
}));
