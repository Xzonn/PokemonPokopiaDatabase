import { parseTSV } from "@/utils/parser";

import raw from "./item-placement.txt?raw";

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
