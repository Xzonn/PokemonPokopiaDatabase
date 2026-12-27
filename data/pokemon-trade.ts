import { parseTSV } from "@/utils/parser";

import raw from "./pokemon-trade.txt?raw";

export const PokemonTrades = parseTSV(raw, (row) => ({
  kind: row["来源"],
  pokemon: row["图鉴编号"],
  item: Number(row["道具"]),
  count: Number(row["数量"]),
  value: Number(row["价值"]),
  chance: Number(row["概率"]),
  dlc: Number(row["追加内容"]),
  furniture: Number(row["家具分类"]),
  cloud: row["云岛"] === "1",
}));
