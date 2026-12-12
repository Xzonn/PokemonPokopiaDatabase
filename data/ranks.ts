import { parseTSV } from "@/utils/parser";

import environmentText from "./environment-rank.txt?raw";
import unlockText from "./environment-unlock.txt?raw";
import { ShopGroups } from "./shop";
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

// 没有单独设置等级门槛的地方商品，列在该地的初始等级，并保留其他购买条件。
const environmentStock = ShopGroups.flatMap(({ region, levels, extra, stock }) => {
  const gates = levels.length ? levels : [{ region, level: 1 }];
  return stock.flatMap((item) =>
    gates.map(({ region, level }) => {
      const condition = levels.length === 1 ? extra || "—" : item.condition;
      const key = [region, level, item.id, item.shop, item.count, item.price, item.random, condition].join("|");
      return { ...item, key, region, level, condition };
    }),
  );
});

export const EnvironmentShop = Map.groupBy(
  new Map(environmentStock.map((entry) => [entry.key, entry])).values(),
  ({ region }) => region,
);
