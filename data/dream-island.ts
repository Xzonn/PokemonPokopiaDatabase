import { parseTSV } from "@/utils/parser";

import hintText from "./dream-hint.txt?raw";
import islandText from "./dream-island.txt?raw";
import treasureText from "./dream-treasure.txt?raw";

const ids = (value: string) => (value ? value.split("|").map(Number) : []);
export const DreamIslands = parseTSV(islandText, (row) => ({
  id: row["编号"],
  name: row["名称"],
  dolls: ids(row["玩偶"]),
  rarePokemon: row["稀有宝可梦"],
  materials: ["介绍物品", "自然物件", "建筑摆设", "建筑地形方块", "场景物件掉落"].map((label) => ({
    label,
    items: ids(row[label]),
  })),
  pools: ids(row["宝物奖池"]),
}));

export const DreamTreasure = parseTSV(treasureText, (row) => ({
  pool: Number(row["奖池"]),
  type: Number(row["类型"]),
  id: Number(row["编号"]),
  count: Number(row["数量"]),
  weight: Number(row["权重"]),
  dlc: Number(row["追加内容"]),
}));

export const DreamHints = parseTSV(hintText, (row) => ({
  group: Number(row["提示组"]),
  habitat: Number(row["栖息地"]),
  weight: Number(row["权重"]),
  dlc: Number(row["追加内容"]),
}));
