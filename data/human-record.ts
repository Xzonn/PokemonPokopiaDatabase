import { parseTSV } from "@/utils/parser";

import raw from "./human-record.txt?raw";

export const HumanRecords = parseTSV(raw, (row) => ({
  item: Number(row["道具编号"]),
  unlock: row["解锁"],
  text: row["正文"].replaceAll("\\n", "\n"),
}));
