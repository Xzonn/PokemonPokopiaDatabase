import { parseTSV } from "@/utils/parser";

import raw from "./item-interaction.txt?raw";

export const ItemInteractions = Map.groupBy(
  parseTSV(raw, (row) => ({
    item: Number(row["道具"]),
    label: row["属性"],
    effects: row["效果"].split("|"),
  })),
  (entry) => entry.item,
);
