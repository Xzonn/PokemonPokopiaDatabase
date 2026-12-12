import { parseTSV } from "@/utils/parser";

import environmentText from "./environment-rank.txt?raw";
import unlockText from "./environment-unlock.txt?raw";
import { ShopStock, formatShopCondition } from "./shop";
import rankText from "./trainer-rank.txt?raw";

export const TrainerRanks = parseTSV(rankText, (row) => ({
  name: row["名称"],
  japanese: row["日文"],
  english: row["英文"],
  condition: row["条件"],
  regions: row["区域"].split("|").map(Number),
  pokemon: row["剧情宝可梦"]?.split("|").filter(Boolean) ?? [],
}));

export const EnvironmentPoints = parseTSV(environmentText, (row) => ({
  region: row["地点"],
  levels: row["升级分数"].split("|").map(Number),
}));

export const EnvironmentUnlocks = parseTSV(unlockText, (row) => ({
  region: row["地点"],
  level: Number(row["等级"]),
  notes: row["内容"],
  rewards: row["奖励"]
    ? row["奖励"].split("|").map((item) => {
        const [id, count] = item.split(",").map(Number);
        return { id, count };
      })
    : [],
  label: row["链接名称"],
  href: row["链接"],
}));

const levelPattern = /([\p{Script=Han}]+)环境等级达到(\d+)级/gu;
const regionPoolPattern = /([\p{Script=Han}]+)的商品池已启用/gu;
const regionNames = new Set(EnvironmentPoints.map(({ region }) => region));

// 没有单独设置等级门槛的地方商品，列在该地的初始等级，并保留其他购买条件。
const environmentStock = ShopStock.flatMap((stock) => {
  const thresholds = Array.from(stock.condition.matchAll(levelPattern), ([clause, region, level]) => ({
    clause,
    region,
    level: Number(level),
  }));
  const regions = new Set(
    Array.from(stock.condition.matchAll(regionPoolPattern), ([, region]) => region).concat(
      stock.shop === "云岛商店" ? "云岛" : stock.shop,
    ),
  );
  const gates = thresholds.length ? thresholds : [...regions].map((region) => ({ region, level: 1, clause: "" }));
  const condition = formatShopCondition(
    thresholds.length === 1
      ? stock.condition
          .split(" 并且 ")
          .filter((part) => part !== thresholds[0].clause)
          .join(" 并且 ")
      : stock.condition,
  );
  return [...new Map(gates.map((gate) => [`${gate.region}-${gate.level}`, gate])).values()]
    .filter(({ region }) => regionNames.has(region))
    .map(({ region, level }) => {
      const key = [region, level, stock.id, stock.shop, stock.count, stock.price, stock.random, condition].join("|");
      return { ...stock, key, region, level, condition };
    });
});

export const EnvironmentShop = Map.groupBy(
  new Map(environmentStock.map((entry) => [entry.key, entry])).values(),
  ({ region }) => region,
);
