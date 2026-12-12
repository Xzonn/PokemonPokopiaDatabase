import { Grid, Input, Select, Table, type TableColumnsType, Tag } from "antd";
import { useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { GuideIntro, GuidePagination } from "@/components/site/GuideTable";
import { CollectiblePacks, type CollectibleSource, DreamDolls, MusicCDs } from "@/data/collectible";
import { ItemDataById } from "@/data/item";
import { Link } from "@/utils/components/Link";
import { TableCommonProps } from "@/utils/consts";

import { withPageTheme } from "../layout";

const packColors = ["default", "cyan", "magenta"];
const sourceColors: Record<string, string> = {
  发光挖掘点: "gold",
  梦岛宝物: "cyan",
  固定地点: "green",
  心愿剧情: "purple",
  商店: "blue",
  "3D打印": "default",
};
const pagination = { ...GuidePagination, defaultPageSize: 15, pageSizeOptions: [15, 30, 60] };

function Sources({ sources }: { sources: CollectibleSource[] }) {
  return (
    <div className="grid gap-2">
      {[...Map.groupBy(sources, ({ kind }) => kind)].map(([kind, entries]) => (
        <div
          key={kind}
          className="flex flex-wrap items-baseline gap-x-2 gap-y-1"
        >
          <Tag
            className="m-0"
            color={sourceColors[kind]}
          >
            {kind}
          </Tag>
          {entries.map(({ label, href, detail, items }) => (
            <span
              key={label + (detail ?? "")}
              className="text-gray-700"
            >
              {href ? <Link href={href}>{label.replace(/的城镇$/, "")}</Link> : label}
              {detail ? <span className="ml-1 text-xs text-gray-600">（{detail}）</span> : null}
              {items?.map(({ id, count }) => (
                <span
                  key={id}
                  className="ml-1"
                >
                  <ItemLink
                    id={id}
                    name={ItemDataById[id].name}
                    count={count}
                  />
                </span>
              ))}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

type Collectible = {
  item: (typeof MusicCDs)[number]["item"];
  pack: number;
  sources: CollectibleSource[];
  track?: number;
  island?: (typeof DreamDolls)[number]["island"];
};

function CollectibleTable({ entries, cds }: { entries: Collectible[]; cds?: boolean }) {
  const [query, setQuery] = useState("");
  const [pack, setPack] = useState<number>();
  const [source, setSource] = useState<string>();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(pagination.defaultPageSize);
  const desktop = Grid.useBreakpoint().md;
  const keyword = query.trim().toLowerCase();
  const visible = entries.filter(
    ({ item, track, pack: itemPack, island, sources }) =>
      (pack === undefined || pack === itemPack) &&
      (!source || sources.some(({ kind }) => kind === source)) &&
      [item.name, item.japanese, item.english, track?.toString(), island?.name].some((value) =>
        value?.toLowerCase().includes(keyword),
      ),
  );
  const destination = (island: NonNullable<Collectible["island"]>) =>
    island.id ? (
      <Link href={`/dream-islands/${island.id}`}>{island.name}</Link>
    ) : (
      <Link href="/dream-islands#随机目的地">随机目的地</Link>
    );
  const entryColumn: TableColumnsType<Collectible>[number] = {
    title: cds ? "乐曲" : "玩偶",
    width: desktop ? (cds ? "26%" : "23%") : "41%",
    render: (_, { item, track, pack, island }) => (
      <div className="grid gap-1">
        <strong>
          <ItemLink
            id={item.id}
            name={item.name}
          />
        </strong>
        <div className="flex flex-wrap items-center gap-1 text-xs text-gray-600">
          {track !== undefined ? <span className="tabular-nums">No. {track}</span> : null}
          <Tag
            className="m-0"
            color={packColors[pack]}
          >
            {CollectiblePacks[pack]}
          </Tag>
        </div>
        {!desktop && island ? destination(island) : null}
      </div>
    ),
  };
  const columns: TableColumnsType<Collectible> = [
    entryColumn,
    ...(!cds && desktop
      ? [
          {
            title: "前往梦岛",
            width: "20%",
            render: (_: unknown, { island }: Collectible) => island && destination(island),
          },
        ]
      : []),
    { title: "获取途径", render: (_, { sources }) => <Sources sources={sources} /> },
  ];
  return (
    <>
      <div className="grid grid-cols-2 gap-2 rounded-xl border border-purple-100 bg-gray-50 p-3 sm:flex sm:flex-wrap">
        <Input
          aria-label={cds ? "搜索乐曲" : "搜索玩偶"}
          className="col-span-2 w-full sm:max-w-72"
          placeholder={cds ? "乐曲名称或 CD 编号" : "玩偶或梦岛名称"}
          value={query}
          allowClear
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
          }}
        />
        <Select
          aria-label="收录版本"
          className="w-full sm:w-36"
          placeholder="全部版本"
          value={pack}
          allowClear
          options={CollectiblePacks.map((label, value) => ({ label, value }))}
          onChange={(value) => {
            setPack(value);
            setPage(1);
          }}
        />
        <Select
          aria-label="获取途径"
          className="w-full sm:w-40"
          placeholder="全部获取途径"
          value={source}
          allowClear
          options={[...new Set(entries.flatMap(({ sources }) => sources.map(({ kind }) => kind)))].map((value) => ({
            value,
          }))}
          onChange={(value) => {
            setSource(value);
            setPage(1);
          }}
        />
      </div>
      <Table
        {...TableCommonProps}
        className="guide-data-table"
        sticky={false}
        scroll={undefined}
        pagination={{
          ...pagination,
          current: page,
          pageSize,
          onChange: (current, size) => {
            setPage(current);
            setPageSize(size);
          },
        }}
        rowKey={({ item }) => item.id}
        columns={columns}
        dataSource={visible}
      />
    </>
  );
}

function CollectiblesPage() {
  return (
    <>
      <GuideIntro title="CD 与玩偶">
        收集音乐 CD 后，可以用{" "}
        <ItemLink
          id={1802}
          name="CD播放器"
        />{" "}
        播放乐曲。调查摆放好的玩偶，可以呼叫飘飘球前往梦岛。
      </GuideIntro>
      <section>
        <h2 id="音乐CD">CD 乐曲一览</h2>
        <CollectibleTable
          entries={MusicCDs}
          cds
        />
      </section>
      <section>
        <h2 id="玩偶">梦岛玩偶一览</h2>
        <CollectibleTable entries={DreamDolls} />
      </section>
    </>
  );
}

export default withPageTheme(CollectiblesPage);
