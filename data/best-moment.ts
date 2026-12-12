import { parseTSV } from "@/utils/parser";

import raw from "./best-moment.txt?raw";

export const BestMoments = parseTSV(raw, (row) => ({
  id: Number(row["编号"]),
  name: row["名称"],
  count: Number(row["数量"]),
  groups: row["宝可梦"] ? row["宝可梦"].split("|").map((group) => group.split(",")) : [],
  partial: row["部分动作"] === "1",
  materials: row["道具"]
    ? row["道具"].split("|").map((group) => {
        const [type, ...ids] = group.split(",");
        return { type, items: ids.map(Number) };
      })
    : [],
  icon: Number(row["图标"]),
  frame: row["相框"],
  requirement: row["要求"],
}));
