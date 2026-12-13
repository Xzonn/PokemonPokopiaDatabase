import { parseTSV } from "@/utils/parser";

import collection from "./water-collection.txt?raw";
import direct from "./water-reward.txt?raw";

export const WaterCrops = [
  { seed: 55, stages: [347, 348, 150], harvest: 8 },
  { seed: 56, stages: [349, 350, 149], harvest: 14 },
  { seed: 59, stages: [351, 352, 818], harvest: 20 },
  { seed: 60, stages: [353, 354, 152], harvest: 21 },
  { seed: 518, stages: [509, 510, 511], harvest: 520 },
];

export const SeabedFlowers = [
  { seed: 481, flower: 439 },
  { seed: 482, flower: 474 },
  { seed: 483, flower: 475 },
  { seed: 484, flower: 476 },
  { seed: 485, flower: 477 },
];

const eligibility = (row: Record<string, string>) => ({
  item: Number(row["道具"]),
  conditions: [row["条件"], ["", "开放“冒泡泡”", "开放“乐陶陶”"][Number(row["追加内容"])]].filter(Boolean),
});

export const WaterRewards = parseTSV(direct, (row, key) => ({
  ...eligibility(row),
  key,
  place: row["地点"],
  areas: row["区域"].split("|"),
  count: Number(row["数量"]),
  weight: Number(row["权重"]),
}));

export const WaterCollection = parseTSV(collection, (row) => ({
  ...eligibility(row),
  places: row["地点"].split("|"),
  area: row["区域"],
  type: row["类型"],
  probability: Number(row["概率"]),
}));
