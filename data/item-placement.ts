import { parseTSV } from "@/utils/parser";

import hardness from "./item-hardness.txt?raw";
import raw from "./item-placement.txt?raw";

export const ItemHardness = Map.groupBy(
  parseTSV(hardness, (row) => ({
    item: Number(row["道具"]),
    durability: Number(row["耐久值"]),
    rockSmash: row["碎岩"],
    cut: row["居合劈"],
  })),
  (entry) => entry.item,
);

export const ItemPlacements = new Map(
  parseTSV(
    raw,
    (row) =>
      [
        Number(row["道具"]),
        {
          size: row["尺寸"],
          space: Number(row["占地"]),
          colors: row["上色"].replaceAll("|", "、"),
          patterns: row["彩绘"].replaceAll("|", "、"),
          linking: row["拼接"] === "1",
        },
      ] as const,
  ),
);
