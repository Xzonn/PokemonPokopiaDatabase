import { parseTSV } from "@/utils/parser";

import raw from "./pokemon-gift.txt?raw";

export const PokemonGifts = parseTSV(raw, (row) => ({ pokemon: row["图鉴编号"], item: Number(row["道具编号"]) }));
