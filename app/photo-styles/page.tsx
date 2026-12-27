import { Descriptions, Input, Select, Table, Tag } from "antd";
import { useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { GuideIntro, GuidePagination, PhotoGuideLinks, RelatedGuides } from "@/components/site/GuideTable";
import { ItemDataById } from "@/data/item";
import raw from "@/data/photo-style.txt?raw";
import { Link, PhotoIcon, TableCommonProps, parseTSV } from "@/utils";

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
  "发型",
  "发色",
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
  { key: "clothes", label: "玩家装扮", rule: "每个参与判定的部位通常计 1 分，符合风格时计 4 分。" },
  { key: "pose", label: "姿势与表情", rule: "任一项符合风格时加 5 分，姿势和表情合计一次。" },
  { key: "frame", label: "相框", rule: "使用相框计 2 分，符合风格时计 5 分。" },
  { key: "sticker", label: "贴纸", rule: "使用贴纸计 2 分，符合风格时计 5 分。贴多张只取最高分。" },
  {
    key: "models",
    label: "模特与饰品",
    rule: "按舞台显示的条件邀请模特。每只宝可梦可在不同部位佩戴最多 3 件饰品，符合主题的饰品会提高评分。",
  },
  {
    key: "stage",
    label: "舞台布置",
    rule: "家具、玩具及舞台墙纸可参与评分。同种道具即使改色或彩绘也只计前 4 件。摆上模特喜欢的东西可进一步加分，方块、食物和材料不加分。",
  },
  {
    key: "range",
    label: "拍摄范围",
    rule: "在舞台上查看打分范围，将道具布置在范围内。可从舞台相机标志固定机位拍摄，重拍时可继承照片装饰。",
  },
];
const sources = (value: string) =>
  value
    ? value.split("|").map((part) => {
        const [label, href] = part.split(",");
        return { label, href };
      })
    : [];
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
  sources: sources(row["获取方式"]),
  accessories: sources(row["饰品获取"]),
})).sort((a, b) => Number(!a.icon) - Number(!b.icon));
type PhotoEntry = (typeof entries)[number];
const byPart = new Map(entries.map((entry) => [`${entry.group},${entry.id}`, entry]));
const matchesStyle = (entry: PhotoEntry, style: string) =>
  entry.styles.includes(style) || entry.colors.some((color) => color.style === style);

function Acquisition({ entry }: { entry: PhotoEntry }) {
  if (!entry.sources.length && !entry.accessories.length) return "—";
  return (
    <div className="flex flex-col items-start gap-1">
      {entry.sources.map(({ label, href }) =>
        href ? (
          <Link
            key={href}
            href={href}
          >
            {label}
          </Link>
        ) : (
          <div key={label}>{label}</div>
        ),
      )}
      {entry.accessories.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Tag className="m-0">饰品道具</Tag>
          {entry.accessories.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
            >
              {label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function PhotoStyles() {
  const [group, setGroup] = useState(0);
  const [style, setStyle] = useState<string>();
  const [query, setQuery] = useState("");
  const keyword = query.trim().toLowerCase();
  const matches = entries.filter(
    (entry) =>
      entry.group === group &&
      (entry.name.toLowerCase().includes(keyword) ||
        [...entry.sources, ...entry.accessories].some(({ label }) => label.toLowerCase().includes(keyword))) &&
      (!style || matchesStyle(entry, style) || entry.parts.some((part) => matchesStyle(byPart.get(part)!, style))),
  );
  return (
    <>
      <GuideIntro title="拍照风格">
        按类别查找相框、贴纸、姿势、表情、发型、发色和装扮，查看获取方式与对应风格。
        <div className="mt-2">
          <Link href="/trends">查看潮流道具、模特和奖励 →</Link>
        </div>
        <PhotoGuideLinks />
      </GuideIntro>
      <section>
        <h2
          id="风格得分"
          className="scroll-mt-24"
        >
          风格得分
        </h2>
        <div className="mx-auto mb-4 max-w-6xl space-y-2 text-sm text-gray-600">
          <div>
            3.0.0 免费更新后，在干巴巴荒野的城镇环境等级达到 5 级时，可花 300 生活币购买
            <ItemLink
              id={2110}
              name="无人机"
            />
            。从相机菜单选择无人机相机即可自由取景。
          </div>
          <div>
            拍摄靓照时，使用
            <ItemLink
              id={2648}
              name="拍摄舞台A"
            />
            或
            <ItemLink
              id={2111}
              name="拍摄舞台B"
            />
            ，并向奶仙啵啵提交照片评分。
          </div>
          <div>
            心愿需要获得 100 分。达到 100,000 分后，可在<Link href="/challenges#challenge-778">相应挑战</Link>领取
            <ItemLink
              id={414}
              name="冠冕"
            />
            。
          </div>
        </div>
        <Descriptions
          className="description-2 mx-auto max-w-6xl"
          bordered
          size="small"
          column={{ xs: 1, sm: 1, md: 1, lg: 2 }}
          items={scoring.map(({ key, label, rule }) => ({
            key,
            label,
            children: rule,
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
              onChange={(value) => {
                setGroup(value);
                if (value >= 14) setStyle(undefined);
              }}
              options={groups.map((label, value) => ({ label, value }))}
            />
            <Select
              aria-label="风格"
              className="min-w-32"
              allowClear
              placeholder="全部风格"
              disabled={group >= 14}
              value={style}
              onChange={setStyle}
              options={styles.map((value) => ({ value }))}
            />
            <Input
              aria-label="搜索名称或获取方式"
              className="max-w-60"
              placeholder="名称或获取方式"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              allowClear
            />
            <Tag color="purple">{matches.length} 项</Tag>
          </div>
          {group >= 7 && group <= 12 && (
            <div className="mb-3 text-sm text-gray-600">
              百变怪可以在镜子前变身为佩戴饰品的模样，无需持有实物。标有“饰品道具”的途径可获得给宝可梦佩戴的饰品。
            </div>
          )}
          <Table<PhotoEntry>
            {...TableCommonProps}
            className="guide-data-table"
            scroll={undefined}
            rowKey="id"
            onRow={(entry) => ({
              id: entry.group === 0 ? `frame-${entry.id}` : undefined,
              className: "scroll-mt-24 target:bg-purple-50",
            })}
            dataSource={matches}
            pagination={GuidePagination}
            columns={[
              {
                title: groups[group],
                render: (_, entry) => (
                  <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center">
                    {entry.icon > 0 && (
                      <PhotoIcon
                        icon={entry.icon}
                        size={52}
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
                ),
              },
              {
                title: group === 13 ? "套装部件" : "颜色与风格",
                hidden: group !== 13 && !matches.some((entry) => entry.colors.length),
                render: (_, entry) => (
                  <div className="grid gap-2 text-sm">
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
                          className="flex flex-wrap items-start gap-2"
                        >
                          <Tag className="m-0">{groups[piece.group]}</Tag>
                          <span className="text-gray-600">{piece.name}</span>
                        </div>
                      );
                    })}
                    {!entry.parts.length && !entry.colors.length && "—"}
                  </div>
                ),
              },
              {
                title: group === 3 ? "关联姿势" : "获取方式",
                render: (_, entry) => <Acquisition entry={entry} />,
              },
            ]}
          />
        </div>
      </section>
      <RelatedGuides paths={["/trends", "/best-moments", "/friendship-gifts", "/human-records"]} />
    </>
  );
}
export default withPageTheme(PhotoStyles);
