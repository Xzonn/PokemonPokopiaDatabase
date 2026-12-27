import { Checkbox, Empty, Input, Select, Table, type TableColumnsType, Tag } from "antd";
import { useState } from "react";

import { HabitatLink } from "@/components/habitat/HabitatLink";
import { ItemLink } from "@/components/item/ItemLink";
import { PokemonCell } from "@/components/pokemon/PokemonCell";
import { GuideIntro, GuidePagination, RelatedGuides, percent } from "@/components/site/GuideTable";
import { Underground } from "@/components/site/Underground";
import { AppraisalConditions, AppraisalGroups, FossilFinds, FossilLocations, getAppraisalOdds } from "@/data/appraisal";
import { dig } from "@/data/field-rewards.json";
import { HabitatData } from "@/data/habitat";
import { ItemDataById } from "@/data/item";
import { PokemonDataByName } from "@/data/pokemon";
import type { AppraisalRecipes } from "@/data/recipe-source";
import { Link } from "@/utils/components/Link";
import { TableCommonProps } from "@/utils/consts";

import { withPageTheme } from "../layout";

type AppraisalGroup = (typeof AppraisalGroups)[number];
type AppraisalRow = ReturnType<typeof getAppraisalOdds>[number] & { product?: number };
type RecipeProps = { recipes: typeof AppraisalRecipes };

const fossilIds = new Set(FossilFinds.map(({ item }) => item));
const fossilDisplays = HabitatData.filter(({ detail }) => detail.some(({ itemId }) => itemId && fossilIds.has(itemId)));

const appraisalColumns: TableColumnsType<AppraisalRow> = [
  {
    title: "鉴定结果",
    render: (_, { item, count, product }) => (
      <div className="flex flex-wrap items-center gap-1.5">
        <ItemLink
          id={item}
          name={ItemDataById[item].name}
          count={count > 1 ? count : undefined}
        />
        {!!product && (
          <Link href={`/i/${product}#配方解锁方式`}>
            <Tag color="purple">学会制作{ItemDataById[product].name}</Tag>
          </Link>
        )}
      </div>
    ),
  },
  {
    title: "鉴定概率",
    dataIndex: "probability",
    align: "right",
    width: 98,
    defaultSortOrder: "descend",
    sorter: (a, b) => a.probability - b.probability,
    className: "tabular-nums",
    render: (value: number) => <strong>{percent(value)}</strong>,
  },
  {
    title: "权重",
    dataIndex: "weight",
    align: "right",
    width: 54,
    className: "text-gray-500 tabular-nums",
  },
];

const conditionColumn: TableColumnsType<AppraisalRow>[number] = {
  title: "解锁条件",
  className: "w-[30%] text-xs sm:w-[34%] sm:text-sm",
  render: (_, { condition }) => {
    if (!condition) return "—";
    const { href, label } = AppraisalConditions[condition];
    return <Link href={href}>{label}</Link>;
  },
};

function AppraisalPool({ group, query, recipes }: { group: AppraisalGroup; query: string } & RecipeProps) {
  const conditions = [
    ...new Set(group.rewards.map(({ condition }) => condition).filter((condition) => condition !== "")),
  ];
  const [unlocked, setUnlocked] = useState(conditions);
  const rows = getAppraisalOdds(group.rewards, new Set(unlocked))
    .filter(({ item }) => ItemDataById[item].name.toLowerCase().includes(query))
    .map((row) => ({
      ...row,
      product: recipes.find(({ source, results }) => source === group.item && results.includes(row.item))?.product,
    }));

  return (
    <section>
      <div className="guide-heading">
        <h2
          id={`appraisal-${group.item}`}
          className="scroll-mt-24"
        >
          <ItemLink
            id={group.item}
            name={group.name}
          />
        </h2>
        <span>
          <Tag color={group.color}>{group.series}</Tag>
        </span>
      </div>
      <div className="mx-auto max-w-5xl">
        {conditions.length > 0 && (
          <div className="mb-3 space-y-2 rounded-xl border border-purple-100 bg-purple-50 p-3 text-sm">
            <div className="font-semibold">已满足的解锁条件</div>
            <Checkbox.Group
              aria-label={`${group.name}已满足的解锁条件`}
              className="flex gap-x-3 gap-y-2"
              value={unlocked}
              onChange={setUnlocked}
              options={conditions.map((value) => ({ value, label: AppraisalConditions[value].label }))}
            />
          </div>
        )}
        <Table<AppraisalRow>
          {...TableCommonProps}
          className="guide-data-table"
          scroll={{ x: 350 }}
          columns={conditions.length ? [...appraisalColumns, conditionColumn] : appraisalColumns}
          dataSource={rows}
          pagination={GuidePagination}
          rowKey="item"
        />
      </div>
    </section>
  );
}

const fossilColumns: TableColumnsType<(typeof FossilFinds)[number] & { probability: number }> = [
  {
    title: "化石部件",
    render: (_, { item }) => (
      <ItemLink
        id={item}
        name={ItemDataById[item].name}
      />
    ),
  },
  {
    title: "化石池内概率",
    align: "right",
    width: 126,
    className: "tabular-nums",
    render: (_, { probability }) => percent(probability),
  },
  {
    title: "权重",
    dataIndex: "weight",
    align: "right",
    width: 56,
    className: "text-gray-500 tabular-nums",
  },
];

const fossilDisplayColumns: TableColumnsType<(typeof fossilDisplays)[number]> = [
  {
    title: "化石宝可梦",
    width: "28%",
    render: (_, { pokemon }) => <PokemonCell pokemon={PokemonDataByName[pokemon[0].form]} />,
  },
  {
    title: "展示台与所需部件",
    render: (_, { detail, index }) => (
      <div className="space-y-2">
        <HabitatLink
          id={index}
          showDetail={false}
        />
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {detail.map(({ name, count, itemId, categoryId }) => (
            <div key={name}>
              <ItemLink
                name={name}
                id={itemId}
                categoryId={categoryId}
                count={count > 1 ? count : undefined}
              />
            </div>
          ))}
        </div>
      </div>
    ),
  },
];

const islandColumns: typeof fossilColumns = [
  ...fossilColumns,
  {
    title: "每次挖掘 · 普通抽取",
    width: 155,
    align: "right",
    className: "tabular-nums",
    render: (_, row) => `${(row.island!.normal * 100).toFixed(4)}%`,
  },
  {
    title: `登记满 ${dig.threshold} 种后`,
    width: 123,
    align: "right",
    className: "tabular-nums",
    render: (_, row) => `${(row.island!.advanced * 100).toFixed(4)}%`,
  },
];

function Fossils() {
  const [location, setLocation] = useState(12);
  const finds = FossilFinds.filter(({ locations }) => locations.includes(location));
  const total = finds.reduce((sum, { weight }) => sum + weight, 0);

  return (
    <>
      <section>
        <h2
          id="化石挖掘"
          className="scroll-mt-24"
        >
          化石挖掘
        </h2>
        <div className="mx-auto max-w-5xl">
          <div className="space-y-3">
            <div className="text-sm text-gray-600">
              打碎发光的地面可直接挖出化石。池内概率表示已挖到化石时得到指定部件的机会。
              {location === dig.island && (
                <Link href="#发光地面">每次挖掘的概率按全部候选开放、权重未衰减且成功取出计算。</Link>
              )}
            </div>
            <Select
              aria-label="化石挖掘地点"
              className="w-full sm:w-56"
              value={location}
              onChange={setLocation}
              options={FossilLocations.map(({ id, name }) => ({ value: id, label: name }))}
            />
          </div>
          <Table
            {...TableCommonProps}
            className="guide-data-table"
            scroll={{ x: location === dig.island ? 630 : 350 }}
            columns={location === dig.island ? islandColumns : fossilColumns}
            dataSource={finds.map((entry) => ({ ...entry, probability: entry.weight / total }))}
            pagination={GuidePagination}
            rowKey="item"
          />
        </div>
      </section>
      <section>
        <h2
          id="化石拼装"
          className="scroll-mt-24"
        >
          化石拼装
        </h2>
        <div className="mx-auto max-w-5xl">
          <div className="text-sm text-gray-600">把同一套化石放上所需的台座或展示台，即可组成对应的栖息地。</div>
          <Table
            {...TableCommonProps}
            className="guide-data-table"
            scroll={{ x: 350 }}
            columns={fossilDisplayColumns}
            dataSource={fossilDisplays}
            pagination={false}
            rowKey="index"
          />
        </div>
      </section>
    </>
  );
}

function AppraisalsPage({ recipes }: RecipeProps) {
  const [type, setType] = useState<number>();
  const [query, setQuery] = useState("");
  const keyword = query.trim().toLowerCase();
  const groups = AppraisalGroups.filter(
    (group) =>
      (type === undefined || group.item === type) &&
      group.rewards.some(({ item }) => ItemDataById[item].name.toLowerCase().includes(keyword)),
  );

  return (
    <>
      <GuideIntro title="遗失物鉴定与化石">
        把挖到的遗失物交给擅长<Link href="/specialties#鉴定">鉴定</Link>的宝可梦，或使用宝可梦中心的电脑鉴定。
        每次从对应奖池抽取一个结果，概率由当前满足条件的道具权重决定。
        <div className="mt-2 flex flex-wrap justify-center gap-x-4">
          <Link href="#发光地面">发光地面</Link>
          <Link href="#化石挖掘">化石挖掘</Link>
          <Link href="#化石拼装">化石拼装</Link>
        </div>
      </GuideIntro>
      <section>
        <div className="mx-auto grid max-w-5xl gap-2 rounded-xl border border-purple-100 bg-gray-50 p-3 sm:flex">
          <Select
            aria-label="遗失物类型"
            className="w-full sm:w-56"
            placeholder="全部遗失物"
            allowClear
            value={type}
            onChange={setType}
            options={AppraisalGroups.map(({ item, name }) => ({ value: item, label: name }))}
          />
          <Input
            aria-label="搜索鉴定结果"
            className="w-full sm:max-w-80"
            placeholder="搜索鉴定结果道具"
            allowClear
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        {!groups.length && (
          <Empty
            className="my-4"
            description="没有符合条件的鉴定结果"
          />
        )}
      </section>
      {groups.map((group) => (
        <AppraisalPool
          key={group.item}
          group={group}
          recipes={recipes}
          query={keyword}
        />
      ))}
      <Underground />
      <Fossils />
      <RelatedGuides paths={["/specialties", "/dream-islands", "/habitat-list", "/item-list"]} />
    </>
  );
}

export default withPageTheme(AppraisalsPage);
