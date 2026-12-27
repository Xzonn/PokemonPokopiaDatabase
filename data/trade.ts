import { parseTSV } from "@/utils/parser";

import raw from "./trade.txt?raw";

export const TradeItems = parseTSV(raw, (row) => ({
  type: Number(row["种类"]),
  item: Number(row["道具编号"]),
  count: Number(row["数量"]),
  value: Number(row["数值"]),
  chance: Number(row["入选概率"]),
  single: Number(row["单项概率"]),
  groups: row["商品组"]
    ? row["商品组"].split("|").map((entry) => {
        const [group, probability, condition] = entry.split(",");
        return [Number(group), Number(probability), condition] as const;
      })
    : [],
}));
