import { Input, Select } from "antd";
import { useState } from "react";

import { ItemDataById } from "@/data/item";
import raw from "@/data/photo-style.txt?raw";
import { Link, parseTSV } from "@/utils";

import { withPageTheme } from "../layout";

const groups = [
  "相框",
  "贴纸",
  "姿势",
  "表情",
  "上装",
  "下装",
  "鞋子",
  "饰品（头部）",
  "饰品（背部）",
  "饰品（脸部）",
  "饰品（脖子）",
  "饰品（额头）",
  "饰品（臀部）",
  "套装",
];
const styles = ["帅气", "美丽", "可爱", "聪明", "强壮"];
const entries = parseTSV(raw, (row) => ({
  id: Number(row["编号"]),
  group: Number(row["类别"]),
  icon: Number(row["图标"]),
  item: Number(row["道具"]),
  name: row["名称"] || `${groups[Number(row["类别"])]} ${row["编号"]}`,
  styles: styles.filter((_, i) => Number(row["风格"]) & (1 << i)),
  colors: row["颜色"]
    ? row["颜色"].split("|").map((pair) => {
        const [index, colors] = pair.split(":");
        return { style: styles[Number(index)], colors: colors.split(",").join("、") };
      })
    : [],
  parts: row["部件"] ? row["部件"].split("|") : [],
}));
const byPart = new Map(entries.map((entry) => [`${entry.group},${entry.id}`, entry]));
const matchesStyle = (entry: (typeof entries)[number], style: string) =>
  entry.styles.includes(style) || entry.colors.some((color) => color.style === style);

function PhotoStyles() {
  const [group, setGroup] = useState(0);
  const [style, setStyle] = useState<string>();
  const [query, setQuery] = useState("");
  const matches = entries.filter(
    (entry) =>
      entry.group === group &&
      entry.name.includes(query.trim()) &&
      (!style || matchesStyle(entry, style) || entry.parts.some((part) => matchesStyle(byPart.get(part)!, style))),
  );
  return (
    <>
      <section>
        <h1>拍照风格</h1>
      </section>
      <section>
        <h2>风格得分</h2>
        <ul>
          <li>装扮每个部位计 1 分，符合风格时计 4 分。</li>
          <li>姿势或表情符合风格时加 5 分，两项合计最多加 5 分。</li>
          <li>使用相框计 2 分，符合风格时计 5 分。</li>
          <li>使用贴纸计 2 分，符合风格时计 5 分。多张贴纸取最高分。</li>
        </ul>
      </section>
      <section>
        <h2>拍照搭配</h2>
        <div className="mb-4 flex flex-wrap gap-2">
          <Select
            aria-label="类别"
            className="min-w-36"
            value={group}
            onChange={setGroup}
            options={groups.map((label, value) => ({ label, value }))}
          />
          <Select
            aria-label="风格"
            className="min-w-32"
            allowClear
            placeholder="全部风格"
            value={style}
            onChange={setStyle}
            options={styles.map((value) => ({ value }))}
          />
          <Input
            aria-label="搜索名称"
            className="max-w-60"
            placeholder="名称"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            allowClear
          />
        </div>
        {matches.length === 0 && <p>没有符合条件的搭配。</p>}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {matches.map((entry) => (
            <div
              key={entry.id}
              className="flex gap-3"
            >
              {entry.icon > 0 && (
                <span
                  className="photo-icon text-[64px]"
                  aria-hidden="true"
                  style={{ backgroundPosition: `-${entry.icon % 20}em -${Math.floor(entry.icon / 20)}em` }}
                />
              )}
              <div>
                <strong>{entry.item ? <Link href={`/i/${entry.item}`}>{entry.name}</Link> : entry.name}</strong>
                {entry.styles.length > 0 && <div>{entry.styles.join("、")}</div>}
                {entry.colors.map((color) => (
                  <div key={color.style}>
                    {color.style}：{color.colors}
                  </div>
                ))}
                {entry.parts.map((part) => {
                  const piece = byPart.get(part)!;
                  return (
                    <div key={part}>
                      {groups[piece.group]}：{piece.name}
                    </div>
                  );
                })}
                {entry.item > 0 && ItemDataById[entry.item].name !== entry.name && (
                  <div>{ItemDataById[entry.item].name}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
export default withPageTheme(PhotoStyles);
