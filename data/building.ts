import { parseTSV } from "@/utils/parser";

import buildingText from "./building.txt?raw";

function readSkills(value: string) {
  return value
    .split("|")
    .filter(Boolean)
    .map((pair) => {
      const [name, count] = pair.split(",");
      return { name, count: Number(count) };
    });
}

export const Buildings = parseTSV(buildingText, (row) => {
  const minutes = Number(row["分钟"]);
  return {
    id: Number(row["编号"]),
    name: row["建筑"],
    category: row["分类"],
    kits: row["套组"].split("|").map(Number),
    product: Number(row["成品"]),
    materials: row["材料"].split("|").map((pair) => {
      const [id, count] = pair.split(",").map(Number);
      return { id, count };
    }),
    minutes,
    duration: minutes === 1440 ? "次日完成" : minutes >= 60 ? `${minutes / 60} 小时` : `${minutes} 分钟`,
    total: Number(row["宝可梦数量"]),
    skills: readSkills(row["特长"]),
    waterSkills: readSkills(row["水中特长"]),
    pokemon: row["指定宝可梦"].split("|").filter(Boolean),
    residents: Number(row["入住数量"]),
    description: row["说明"],
  };
});

export type Building = (typeof Buildings)[number];
