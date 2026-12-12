import { parseTSV } from "@/utils/parser";

import raw from "./human-record.txt?raw";

export const HumanRecordCategories = {
  1: "报纸",
  2: "日记",
  3: "笔记",
  4: "信件",
  5: "杂志",
  6: "论文",
  7: "照片",
  13: "藏宝图",
} as const;

export const HumanRecordBooks = {
  0: "收藏",
  2: "收藏（冒泡泡）",
  3: "收藏（乐陶陶）",
} as const;

export const HumanRecords = parseTSV(raw, (row) => {
  const category = Number(row["分类编号"]) as keyof typeof HumanRecordCategories;
  const book = Number(row["收藏编号"]) as keyof typeof HumanRecordBooks;
  return {
    item: Number(row["道具编号"]),
    recordId: Number(row["记录编号"]),
    category,
    categoryName: HumanRecordCategories[category],
    order: Number(row["组内顺序"]),
    book,
    bookName: HumanRecordBooks[book],
    unlock: row["解锁"],
    text: row["正文"].replaceAll("\\n", "\n"),
  };
}).sort((a, b) => a.book - b.book || a.category - b.category || a.order - b.order);
