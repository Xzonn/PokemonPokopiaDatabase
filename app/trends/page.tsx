import { Input, Pagination, Select, Table, type TableColumnsType, Tag } from "antd";
import { useEffect, useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { PokemonLink } from "@/components/pokemon/PokemonLink";
import {
  GuideActions,
  GuideIntro,
  GuidePagination,
  RelatedGuides,
  percent,
  useAnchoredPagination,
} from "@/components/site/GuideTable";
import { ItemDataById } from "@/data/item";
import { PokemonDataById } from "@/data/pokemon";
import {
  TrendItems,
  TrendModels,
  TrendPatterns,
  TrendRewards,
  TrendStyleColors,
  TrendStyles,
  TrendTraits,
  TrendWallpapers,
} from "@/data/trend";
import { Link } from "@/utils/components/Link";
import { PaginationConfig, TableCommonProps } from "@/utils/consts";
import { getPokemonFullName } from "@/utils/pokemon";

import { withPageTheme } from "../layout";

type TrendStyle = (typeof TrendStyles)[number];
type TrendItem = (typeof TrendItems)[number];

const styleOptions = TrendStyles.map((value) => ({ value }));
const traitOptions = TrendTraits.map(({ name }) => ({ value: name }));
const entries = TrendItems.map((row) => ({
  ...row,
  name: ItemDataById[row.item].name,
  category: ItemDataById[row.item].category,
}));
const categories = [...new Set(entries.map(({ category }) => category).filter(Boolean))].map((value) => ({ value }));
const tiers = [
  { value: 3, label: "60 分档" },
  { value: 4, label: "100 分档" },
  { value: 5, label: "额外饰品奖池" },
];
const tierLabels = Object.fromEntries(tiers.map(({ value, label }) => [value, label]));

const pools = Map.groupBy(TrendRewards, ({ style, tier }) => `${tier}-${style}`);
const rewards = [...pools.values()].flatMap((pool) => {
  const total = pool.reduce((sum, { weight }) => sum + weight, 0);
  return pool.map((row) => ({ ...row, probability: row.weight / total }));
});

function StyleTags({ styles }: { styles: readonly TrendStyle[] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {styles.map((style) => (
        <Tag
          key={style}
          color={TrendStyleColors[style]}
          className="m-0"
        >
          {style}
        </Tag>
      ))}
    </div>
  );
}

const itemColumns: TableColumnsType<(typeof entries)[number]> = [
  {
    title: "道具",
    render: (_, { item, name, category }) => (
      <>
        <ItemLink
          id={item}
          name={name}
        />
        <div className="text-xs text-gray-500">{category}</div>
      </>
    ),
  },
  {
    title: "固定符合",
    className: "w-[30%]",
    render: (_, { fixed }) => (fixed.length ? <StyleTags styles={fixed} /> : "—"),
  },
  {
    title: "上色或彩绘后符合",
    className: "w-[32%]",
    render: (_, { appearance }) => (appearance.length ? <StyleTags styles={appearance} /> : "—"),
  },
];

function ItemAppearance({ paint, patterns }: TrendItem) {
  return (
    <div className="space-y-2 text-sm">
      {paint.map(({ style, colors, slots }) => (
        <div
          key={style}
          className="flex flex-wrap items-baseline gap-x-2 gap-y-1"
        >
          <Tag
            color={TrendStyleColors[style]}
            className="m-0"
          >
            {style}
          </Tag>
          <span>
            上色部位 {slots} 个，可用颜色为{colors.join("、")}
          </span>
        </div>
      ))}
      {patterns.length > 0 && (
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <StyleTags styles={patterns} />
          <Link href="#彩绘花纹">查看符合这些风格的彩绘花纹 →</Link>
        </div>
      )}
    </div>
  );
}

function TrendItemTable() {
  const [style, setStyle] = useState<TrendStyle>();
  const [category, setCategory] = useState<string>();
  const [query, setQuery] = useState("");
  const { pagination, resetPage } = useAnchoredPagination(
    (anchor) => entries.findIndex(({ item }) => anchor === `trend-item-${item}`),
    () => {
      setStyle(undefined);
      setCategory(undefined);
      setQuery("");
    },
  );
  const keyword = query.trim().toLowerCase();
  const matches = entries.filter(
    ({ name, item, fixed, appearance, category: itemCategory }) =>
      (!style || fixed.includes(style) || appearance.includes(style)) &&
      (!category || category === itemCategory) &&
      (name.toLowerCase().includes(keyword) || String(item).includes(keyword)),
  );

  return (
    <section>
      <h2 id="潮流道具">潮流道具</h2>
      <div className="mx-auto max-w-6xl">
        <div className="mb-3 text-sm text-gray-600">
          道具可因原有风格、配色或彩绘而符合潮流。展开条目可查看具体颜色和可计入的上色部位。
        </div>
        <div className="grid grid-cols-2 gap-2 rounded-xl border border-purple-100 bg-gray-50 p-3 sm:flex sm:flex-wrap">
          <Input
            aria-label="搜索潮流道具"
            className="col-span-2 w-full sm:max-w-72"
            placeholder="道具名称或编号"
            value={query}
            allowClear
            onChange={(event) => {
              setQuery(event.target.value);
              resetPage();
            }}
          />
          <Select
            aria-label="潮流风格"
            className="w-full sm:w-40"
            placeholder="全部风格"
            value={style}
            allowClear
            options={styleOptions}
            onChange={(value) => {
              setStyle(value);
              resetPage();
            }}
          />
          <Select
            aria-label="道具分类"
            className="w-full sm:w-40"
            placeholder="全部分类"
            value={category}
            allowClear
            options={categories}
            onChange={(value) => {
              setCategory(value);
              resetPage();
            }}
          />
        </div>
        <Table
          {...TableCommonProps}
          className="guide-data-table"
          scroll={{ x: 340 }}
          rowKey="item"
          onRow={({ item }) => ({ id: `trend-item-${item}`, className: "scroll-mt-24" })}
          columns={itemColumns}
          dataSource={matches}
          pagination={pagination || GuidePagination}
          expandable={{
            columnWidth: 36,
            rowExpandable: ({ appearance }) => appearance.length > 0,
            expandedRowRender: (record) => <ItemAppearance {...record} />,
          }}
        />
      </div>
    </section>
  );
}

function WallpaperTable() {
  const [style, setStyle] = useState<TrendStyle>();
  const { pagination, resetPage } = useAnchoredPagination(
    (anchor) => TrendWallpapers.findIndex(({ item }) => anchor === `wallpaper-${item}`),
    () => setStyle(undefined),
  );
  const matches = TrendWallpapers.filter(({ styles }) => !style || styles.includes(style));

  return (
    <section>
      <h2 id="墙纸风格">墙纸风格</h2>
      <div className="mx-auto max-w-6xl">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Select
            aria-label="墙纸风格"
            className="w-40"
            placeholder="全部风格"
            value={style}
            allowClear
            options={styleOptions}
            onChange={(value) => {
              setStyle(value);
              resetPage();
            }}
          />
          <Tag color="purple">{matches.length} 款墙纸</Tag>
        </div>
        <Table
          {...TableCommonProps}
          className="guide-data-table"
          scroll={{ x: 320 }}
          rowKey="item"
          onRow={({ item }) => ({ id: `wallpaper-${item}`, className: "scroll-mt-24" })}
          dataSource={matches}
          pagination={pagination || GuidePagination}
          columns={[
            {
              title: "墙纸",
              width: "44%",
              render: (_, { item }) => (
                <ItemLink
                  id={item}
                  name={ItemDataById[item].name}
                />
              ),
            },
            { title: "固定符合", render: (_, { styles }) => <StyleTags styles={styles} /> },
          ]}
        />
      </div>
    </section>
  );
}

function PatternCatalogue() {
  const [style, setStyle] = useState<TrendStyle>();
  const matches = TrendPatterns.filter(({ styles }) => !style || styles.includes(style));

  return (
    <section>
      <h2 id="彩绘花纹">彩绘花纹</h2>
      <div className="mx-auto max-w-6xl">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Select
            aria-label="花纹风格"
            className="w-40"
            placeholder="全部风格"
            value={style}
            onChange={setStyle}
            allowClear
            options={styleOptions}
          />
          <Tag color="purple">{matches.length} 种花纹</Tag>
        </div>
        <Table
          {...TableCommonProps}
          className="guide-data-table"
          rowKey="icon"
          dataSource={matches}
          pagination={GuidePagination}
          columns={[
            {
              title: "彩绘花纹",
              width: 82,
              render: (_, { icon }) => (
                <span
                  className="trend-pattern-icon rounded border border-gray-200 text-[32px]"
                  role="img"
                  aria-label={`彩绘花纹 ${icon}`}
                  style={{ backgroundPosition: `-${icon % 20}em -${Math.floor(icon / 20)}em` }}
                />
              ),
            },
            { title: "符合风格", render: (_, { styles }) => <StyleTags styles={styles} /> },
            {
              title: "材料单",
              render: (_, { item }) => (item > 0 ? <Link href={`/i/${item}`}>{ItemDataById[item].name}</Link> : "—"),
            },
          ]}
        />
      </div>
    </section>
  );
}

function TrendRewardTable() {
  const [style, setStyle] = useState<TrendStyle>();
  const [tier, setTier] = useState<number>();
  const matches = rewards.filter((row) => (!style || row.style === style) && (tier === undefined || row.tier === tier));
  return (
    <section>
      <h2 id="靓照奖励">靓照奖励</h2>
      <div className="mx-auto max-w-6xl">
        <div className="mb-3 text-sm text-gray-600 tabular-nums">
          按主题从高分档往下检查，跳过已领取的档位。美丽风格的 100 分档优先抽取未登记的饰品，全部登记后才从整组抽取。
          拍照时符合十种预设潮流之一，奖励从 3 个翻倍到 6
          个。云岛忽略出现条件。表中列出基础数量和同档同风格全部候选可选时的概率。
        </div>
        <div className="flex flex-wrap gap-2">
          <Select
            aria-label="奖励评价档"
            className="w-40"
            placeholder="全部评价档"
            value={tier}
            onChange={setTier}
            allowClear
            options={tiers}
          />
          <Select
            aria-label="奖励风格"
            className="w-40"
            placeholder="全部风格"
            value={style}
            onChange={setStyle}
            allowClear
            options={styleOptions}
          />
        </div>
        <Table
          {...TableCommonProps}
          className="guide-data-table"
          scroll={{ x: 340 }}
          rowKey={({ style, tier, item }) => `${style}-${tier}-${item}`}
          dataSource={matches}
          pagination={GuidePagination}
          columns={[
            {
              title: "奖励道具",
              render: (_, { item, condition }) => (
                <>
                  <ItemLink
                    id={item}
                    name={ItemDataById[item].name}
                    count={3}
                  />
                  {condition ? <div className="text-xs text-gray-500">有额外解锁要求</div> : null}
                </>
              ),
            },
            {
              title: "评价档",
              className: "w-[30%]",
              render: (_, { tier, style }) => (
                <>
                  <div className="mb-1">{tierLabels[tier]}</div>
                  {style ? <StyleTags styles={[style]} /> : null}
                </>
              ),
            },
            {
              title: "组内概率",
              width: 98,
              align: "right",
              className: "tabular-nums",
              sorter: (a, b) => a.probability - b.probability,
              render: (_, { probability, weight }) => (
                <div>
                  <strong>{percent(probability)}</strong>
                  <div className="text-xs text-gray-500">权重 {weight}</div>
                </div>
              ),
            },
          ]}
        />
      </div>
    </section>
  );
}

function ModelGroup({ ids, inviteOnly = false }: { ids: string[]; inviteOnly?: boolean }) {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState<number>(PaginationConfig.defaultPageSize);
  return (
    <div className="my-4">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <Tag color={inviteOnly ? "cyan" : "purple"}>{inviteOnly ? "仅可直接邀请" : "可推荐"}</Tag>
        <span className="text-sm text-gray-600 tabular-nums">{ids.length} 只</span>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-6">
        {ids.slice((page - 1) * size, page * size).map((id) => (
          <div
            key={id}
            className="guide-tile flex items-center px-2 py-1.5"
          >
            <PokemonLink name={getPokemonFullName(PokemonDataById[id])} />
          </div>
        ))}
      </div>
      {ids.length > PaginationConfig.defaultPageSize && (
        <Pagination
          {...GuidePagination}
          className="mt-3 flex-wrap justify-end"
          current={page}
          pageSize={size}
          total={ids.length}
          onChange={(current, pageSize) => {
            setPage(current);
            setSize(pageSize);
          }}
        />
      )}
    </div>
  );
}

function Trends() {
  const [traitName, setTraitName] = useState("红色");
  useEffect(() => {
    const name = new URLSearchParams(window.location.search).get("trait");
    if (name && TrendTraits.some((trait) => trait.name === name)) setTraitName(name);
  }, []);
  const selected = TrendTraits.find((trait) => trait.name === traitName)!;
  return (
    <>
      <GuideIntro title="潮流与靓照">
        在“乐陶陶”的<Link href="/wishes#wish-60">靓照心愿</Link>中，可以向奶仙啵啵查询潮流。
        每周五有新的潮流供选择，也可以保留当前潮流。特别潮流期间，所有玩家可以选择同一主题并获得额外奖励。
        <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1">
          <Link href="#潮流模特">模特特征</Link>
          <Link href="#特别潮流">特别潮流</Link>
          <Link href="#潮流道具">潮流道具</Link>
          <Link href="#墙纸风格">墙纸风格</Link>
          <Link href="#靓照奖励">靓照奖励</Link>
        </div>
        <GuideActions
          links={[
            ["/photo-styles#风格得分", "靓照评分与装扮"],
            ["/trades#alcremie", "饰品交换"],
          ]}
        />
      </GuideIntro>
      <section>
        <h2 id="潮流模特">潮流模特</h2>
        <div className="mx-auto max-w-6xl">
          <div className="mb-3 text-sm text-gray-600">
            普通潮流根据当地宝可梦生成条件，特别潮流使用预设组合。可推荐的宝可梦能参与条件生成，也可以直接邀请。
            实际推荐还受所在区域、角色状态和距离影响。
            仅可直接邀请的宝可梦不会出现在常规推荐中，例如选择蓝色时仍可邀请喷火龙。
          </div>
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-purple-100 bg-gray-50 p-3">
            <Select
              aria-label="模特特征"
              className="w-full sm:w-52"
              showSearch
              value={traitName}
              options={traitOptions}
              onChange={setTraitName}
            />
            <Tag color="purple">共 {selected.recommended.length + selected.inviteOnly.length} 只</Tag>
          </div>
          <div key={traitName}>
            <ModelGroup ids={selected.recommended} />
            <ModelGroup
              ids={selected.inviteOnly}
              inviteOnly
            />
          </div>
          <h3
            id="特别潮流"
            className="scroll-mt-24"
          >
            特别潮流预设组合
          </h3>
          <Table<(typeof TrendModels)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            scroll={{ x: 340 }}
            rowKey={({ style, models }) => `${style}-${models[0].name}`}
            dataSource={TrendModels}
            pagination={GuidePagination}
            columns={[
              { title: "风格", width: 70, render: (_, { style }) => <StyleTags styles={[style]} /> },
              {
                title: "模特特征与示例",
                render: (_, { models }) => (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {models.map(({ trait, name }) => (
                      <div
                        key={name}
                        className="rounded-md border border-gray-200 px-2 py-1.5"
                      >
                        <div className="text-xs text-gray-600">
                          {trait ? (
                            <Link
                              href="#潮流模特"
                              onClick={() => setTraitName(trait)}
                            >
                              {trait}
                            </Link>
                          ) : (
                            "不限特征"
                          )}
                        </div>
                        <PokemonLink name={name} />
                      </div>
                    ))}
                  </div>
                ),
              },
            ]}
          />
        </div>
      </section>
      <TrendItemTable />
      <WallpaperTable />
      <PatternCatalogue />
      <TrendRewardTable />
      <RelatedGuides paths={["/photo-styles", "/trades", "/item-list", "/friendship-gifts"]} />
    </>
  );
}

export default withPageTheme(Trends);
