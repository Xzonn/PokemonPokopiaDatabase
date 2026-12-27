import { parseTSV } from "@/utils/parser";

import cookingText from "./cooking.txt?raw";
import raw from "./item-recipe.txt?raw";

export const Cooking = parseTSV(cookingText, (row) => ({
  id: Number(row["道具编号"]),
  tool: Number(row["厨具"]),
  flavor: row["口味"],
  move: row["强化招式"],
  boost: row["强化等级"],
  pp: Number(row["回复PP"]),
  uses: Number(row["强化次数"]),
  minutes: Number(row["冲浪分钟"]),
  preparations: row["配方"].split("|").map((value) => {
    const [recipe, priority, skill] = value.split(",");
    return { recipe: Number(recipe), priority: Number(priority), skill };
  }),
}));
const smoothies = Cooking.filter((dish) => dish.minutes);
const durations = smoothies.map((dish) => dish.minutes);
export const CookingSummary = `每道料理回复 ${Cooking[0].pp.toLocaleString("zh-CN")} PP。${Cooking.length - smoothies.length} 种料理按强化次数消耗，${smoothies.length} 种冰沙只在冲浪时计时，标称时长为 ${Math.min(...durations)}～${Math.max(...durations)} 分钟，离开冲浪状态后暂停计时。`;

const preparations = new Map(
  Cooking.flatMap((dish) => dish.preparations.map((entry) => [entry.recipe, entry] as const)),
);

export const ItemRecipes = parseTSV(raw, (row) => ({
  item: Number(row["道具编号"]),
  method: Number(row["方式"]),
  recipe: row["配方编号"] ? Number(row["配方编号"]) : undefined,
  quantity: Number(row["产出数量"]),
  cooking: row["方式"] === "1" ? preparations.get(Number(row["配方编号"])) : undefined,
  materials: row["材料"].split("|").map((pair) => {
    const [id, count] = pair.split(",").map(Number);
    return { id, count };
  }),
}));
