import { Card, Descriptions, Empty, Input, Select, Tag } from "antd";
import { useState } from "react";

import { GuideIntro } from "@/components/site/GuideTable";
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
const styleColors: Record<string, string> = {
  帅气: "blue",
  美丽: "purple",
  可爱: "magenta",
  聪明: "cyan",
  强壮: "volcano",
};
const scoring = [
  { key: "clothes", label: "装扮", share: "每个部位基础 25%，符合风格时 100%。", points: "1／4 分" },
  { key: "pose", label: "姿势与表情", share: "任一项符合风格即计 100%。", points: "两项合计最多加 5 分" },
  { key: "frame", label: "相框", share: "使用时计 40%，符合风格时 100%。", points: "2／5 分" },
  { key: "sticker", label: "贴纸", share: "使用时计 40%，符合风格时 100%。多张取最高分。", points: "2／5 分" },
];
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
      <GuideIntro title="拍照风格">
        相框、贴纸、姿势、表情和装扮都能帮助照片符合指定风格。用下方筛选器查看可搭配的项目。
      </GuideIntro>
      <section>
        <h2
          id="风格得分"
          className="scroll-mt-24"
        >
          风格得分
        </h2>
        <div className="mb-2 text-center text-sm text-gray-600">百分比表示该项得分占该项最高分的比例。</div>
        <Descriptions
          className="description-2 mx-auto max-w-6xl"
          bordered
          size="small"
          column={{ xs: 1, sm: 1, md: 1, lg: 2 }}
          items={scoring.map(({ key, label, share, points }) => ({
            key,
            label,
            children: (
              <div>
                {share}
                <div className="text-xs text-gray-500">{points}</div>
              </div>
            ),
          }))}
        />
      </section>
      <section>
        <h2
          id="拍照搭配"
          className="scroll-mt-24"
        >
          拍照搭配
        </h2>
        <div className="mx-auto max-w-6xl">
          <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-purple-100 bg-gray-50 p-3">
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
            <Tag color="purple">{matches.length} 项</Tag>
          </div>
          {matches.length === 0 && (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="没有符合条件的搭配"
            />
          )}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {matches.map((entry) => (
              <Card
                key={entry.id}
                size="small"
                className="h-full border-gray-200 bg-white transition-shadow hover:shadow-md"
              >
                <div className="flex items-start gap-3">
                  {entry.icon > 0 && (
                    <span
                      className="photo-icon rounded-md bg-gray-50 text-[64px]"
                      aria-hidden="true"
                      style={{ backgroundPosition: `-${entry.icon % 20}em -${Math.floor(entry.icon / 20)}em` }}
                    />
                  )}
                  <div className="min-w-0">
                    <strong>{entry.item ? <Link href={`/i/${entry.item}`}>{entry.name}</Link> : entry.name}</strong>
                    {entry.styles.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {entry.styles.map((style) => (
                          <Tag
                            className="m-0"
                            key={style}
                            color={styleColors[style]}
                          >
                            {style}
                          </Tag>
                        ))}
                      </div>
                    )}
                    {entry.item > 0 && ItemDataById[entry.item].name !== entry.name && (
                      <div className="mt-1 text-sm text-gray-600">{ItemDataById[entry.item].name}</div>
                    )}
                  </div>
                </div>
                {(entry.colors.length > 0 || entry.parts.length > 0) && (
                  <div className="mt-3 grid gap-2 border-t border-gray-100 pt-3 text-sm">
                    {entry.colors.map((color) => (
                      <div
                        key={color.style}
                        className="flex items-start gap-2"
                      >
                        <Tag
                          className="m-0"
                          color={styleColors[color.style]}
                        >
                          {color.style}
                        </Tag>
                        <span className="text-gray-600">{color.colors}</span>
                      </div>
                    ))}
                    {entry.parts.map((part) => {
                      const piece = byPart.get(part)!;
                      return (
                        <div
                          key={part}
                          className="flex items-start gap-2"
                        >
                          <Tag className="m-0">{groups[piece.group]}</Tag>
                          <span className="text-gray-600">{piece.name}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
export default withPageTheme(PhotoStyles);
