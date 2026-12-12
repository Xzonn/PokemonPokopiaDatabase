import { parseTSV } from "@/utils/parser";

import raw from "./ditto-move.txt?raw";

export const DittoMoves = parseTSV(raw, (row) => ({
  id: row["锚点"],
  name: row["名称"],
  japanese: row["日文"],
  english: row["英文"],
  teacher: row["导师"],
  region: Number(row["地区"]),
  type: row["种类"],
  wish: Number(row["心愿"]),
  habitat: Number(row["栖息地"]),
  unlock: row["习得条件"],
  use: row["用途"],
  boost: row["强化效果"],
}));

export const DittoMovesByTeacher = Map.groupBy(DittoMoves, (move) => move.teacher);
