import { parseTSV } from "@/utils/parser";

import { DreamIslands } from "./dream-island";
import raw from "./human-record.txt?raw";
import { LocationData } from "./location";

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

export const HumanRecordLocations = [
  ...LocationData.map(({ id, name }) => ({
    value: `t${id}`,
    label: name,
    href: `/location-list#${name}`,
    random: false,
  })),
  ...DreamIslands.map(({ id, name }) => ({
    value: `d${id}`,
    label: name,
    href: `/dream-islands/${id}`,
    random: true,
  })),
];

const locationsByCode = Object.fromEntries(HumanRecordLocations.map((location) => [location.value, location]));

export const HumanRecords = parseTSV(raw, (row) => {
  const category = Number(row["分类编号"]) as keyof typeof HumanRecordCategories;
  const book = Number(row["收藏编号"]) as keyof typeof HumanRecordBooks;
  const locations = row["位置"].split("|").map((code) => {
    const location = locationsByCode[code];
    if (!location.random) return location;
    const island = DreamIslands.find(({ id }) => `d${id}` === code)!;
    const group = island.pools.indexOf(Number(row["宝物奖池"])) + 1;
    return { ...location, label: `${location.label} · 宝物组合 ${group}`, href: `${location.href}#宝物` };
  });
  return {
    item: Number(row["道具编号"]),
    recordId: Number(row["记录编号"]),
    category,
    categoryName: HumanRecordCategories[category],
    order: Number(row["组内顺序"]),
    book,
    bookName: HumanRecordBooks[book],
    locations,
    method: row["途径"],
    hint: row["获取方式"],
    coordinates: row["地图坐标"],
    frame: Number(row["相框"]),
    unlock: row["解锁"],
    icons: row["图标"]
      ? row["图标"].split("|").map((entry) => {
          const [icon, name] = entry.split(",");
          return { icon: Number(icon), name };
        })
      : [],
    text: row["正文"].replaceAll("\\n", "\n"),
  };
}).sort((a, b) => a.book - b.book || a.category - b.category || a.order - b.order);
