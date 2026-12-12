import { Button, Grid, Input, Select, Table, type TableColumnsType, Tag } from "antd";
import { useEffect, useEffectEvent, useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { PokemonLink } from "@/components/pokemon/PokemonLink";
import { GuideIntro, GuidePagination } from "@/components/site/GuideTable";
import { ItemDataById } from "@/data/item";
import { LocationDataById } from "@/data/location";
import { EnvironmentPoints, EnvironmentShop, EnvironmentUnlocks, TrainerRanks } from "@/data/ranks";
import { Link } from "@/utils/components/Link";
import { TableCommonProps } from "@/utils/consts";

import { withPageTheme } from "../layout";

type ShopEntry = NonNullable<ReturnType<typeof EnvironmentShop.get>>[number];

const regionOptions = EnvironmentPoints.map(({ region }) => ({ value: region }));
const levelOptions = Array.from({ length: 10 }, (_, index) => ({ value: index + 1, label: `${index + 1} 级` }));

function SaleType({ random }: { random: boolean }) {
  return (
    <Tag
      className="m-0"
      color={random ? "blue" : "default"}
    >
      {random ? "每日随机" : "固定商品"}
    </Tag>
  );
}

function shopColumns(wide: boolean): TableColumnsType<ShopEntry> {
  const columns: TableColumnsType<ShopEntry> = [
    {
      title: wide ? "商品" : "商品与条件",
      render: (_, entry) => (
        <div className="space-y-1">
          <ItemLink
            id={entry.id}
            name={ItemDataById[entry.id].name}
            count={entry.count > 1 ? entry.count : undefined}
          />
          {!wide ? (
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs text-gray-600">
              <SaleType random={entry.random} />
              {entry.shop !== "普通区域商店" && entry.shop !== entry.region ? <span>{entry.shop}</span> : null}
              {entry.condition !== "—" ? <span>{entry.condition}</span> : null}
            </div>
          ) : null}
        </div>
      ),
    },
  ];
  if (wide)
    columns.push(
      {
        title: "销售方式",
        className: "w-28",
        render: (_, entry) => <SaleType random={entry.random} />,
      },
      {
        title: "出现条件",
        className: "w-[45%]",
        render: (_, entry) => (
          <>
            {entry.shop !== "普通区域商店" && entry.shop !== entry.region ? (
              <div className="text-xs text-gray-600">{entry.shop}</div>
            ) : null}
            <div>{entry.condition}</div>
          </>
        ),
      },
    );
  columns.push({
    title: "生活币",
    width: 88,
    align: "right",
    className: "tabular-nums",
    sorter: (first, second) => first.price - second.price,
    render: (_, { price }) => price,
  });
  return columns;
}

const trainerColumns: TableColumnsType<(typeof TrainerRanks)[number]> = [
  {
    title: "级别",
    className: "w-[24%] sm:w-[16%]",
    render: (_, rank) => (
      <div>
        <Tag
          color="purple"
          className="mr-0 mb-1"
        >
          {rank.name}
        </Tag>
        <div
          lang="ja"
          className="text-xs text-gray-500"
        >
          {rank.japanese}
        </div>
        <div
          lang="en"
          className="text-xs text-gray-500"
        >
          {rank.english}
        </div>
      </div>
    ),
  },
  {
    title: "主线条件与解锁",
    render: (_, rank) => (
      <div className="space-y-2">
        <div>{rank.condition}</div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
          {rank.regions.map((id) => (
            <Link
              key={id}
              href={`/location-list#${LocationDataById[id].name}`}
            >
              {rank.name === "大师" ? "返回干巴巴荒野北部" : LocationDataById[id].name}
            </Link>
          ))}
          {rank.name === "大师" ? <Link href="/ditto-moves#move-magnet-rise">后续习得电磁飘浮</Link> : null}
        </div>
        {rank.pokemon.length ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600">
            <span>剧情宝可梦</span>
            {rank.pokemon.map((name) => (
              <PokemonLink
                key={name}
                name={name}
              />
            ))}
          </div>
        ) : null}
      </div>
    ),
  },
];

function Ranks() {
  const { md } = Grid.useBreakpoint();
  const [region, setRegion] = useState(EnvironmentPoints[0].region);
  const [level, setLevel] = useState(1);
  const [query, setQuery] = useState("");
  const [random, setRandom] = useState<string>();
  const [page, setPage] = useState(1);
  const findRegion = useEffectEvent(() => {
    const anchor = decodeURI(window.location.hash.slice(1));
    if (!EnvironmentPoints.some((place) => place.region === anchor)) return;
    setRegion(anchor);
    setLevel(1);
    setPage(1);
    requestAnimationFrame(() => document.getElementById("环境等级")?.scrollIntoView());
  });
  useEffect(() => {
    const onHash = () => findRegion();
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const stock = EnvironmentShop.get(region) ?? [];
  const stockByLevel = Map.groupBy(stock, (entry) => entry.level);
  const place = EnvironmentPoints.find((row) => row.region === region)!;
  const levels = place.levels.map((points, index) => ({
    level: index + 1,
    points,
    unlock: EnvironmentUnlocks.find((row) => row.region === region && row.level === index + 1),
    stockCount: stockByLevel.get(index + 1)?.length ?? 0,
  }));
  const keyword = query.trim().toLowerCase();
  const matches = (stockByLevel.get(level) ?? []).filter(({ id, random: daily, condition }) => {
    const item = ItemDataById[id];
    return (
      (!random || daily === (random === "daily")) &&
      [item.name, item.japanese, item.english, condition].some((value) => value.toLowerCase().includes(keyword))
    );
  });

  const selectLevel = (value: number) => {
    setLevel(value);
    setPage(1);
  };

  return (
    <>
      <GuideIntro title="环境等级与训练家等级">
        各地区的环境等级随居民的居住舒适度变化，会影响电脑商店和挑战。训练家等级随主线心愿提升，用于通过区域大门。
        <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1">
          <Link href="#训练家等级">训练家等级</Link>
          <Link href="#环境等级">各地环境等级</Link>
          <Link href="#商店解锁">商店解锁</Link>
        </div>
      </GuideIntro>
      <section>
        <h2
          id="训练家等级"
          className="scroll-mt-24"
        >
          训练家等级
        </h2>
        <div className="mx-auto max-w-6xl">
          <Table
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            rowKey="name"
            pagination={false}
            columns={trainerColumns}
            dataSource={TrainerRanks}
          />
        </div>
      </section>
      <section>
        <h2
          id="环境等级"
          className="scroll-mt-24"
        >
          环境等级
        </h2>
        <div className="mx-auto max-w-6xl">
          <div className="mb-3 text-sm text-gray-600">
            居民达到“不太好、一般般、还不错、很不错、特别棒”时，分别计 0、1、2、5、10
            分。传说的宝可梦与幻之宝可梦按两倍计分。
          </div>
          <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
            <Select
              aria-label="环境等级地点"
              className="w-full sm:w-64"
              options={regionOptions}
              value={region}
              onChange={(value) => {
                setRegion(value);
                selectLevel(1);
              }}
            />
            <Link href={`/location-list#${region}`}>查看地区资料 →</Link>
            <Link href={`/challenges#${region}`}>查看当地挑战 →</Link>
          </div>
          <Table<(typeof levels)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            rowKey="level"
            pagination={false}
            dataSource={levels}
            columns={[
              {
                title: "等级",
                dataIndex: "level",
                width: 53,
                align: "right",
                className: "tabular-nums",
                render: (value) => <strong>{value}</strong>,
              },
              { title: "所需分数", dataIndex: "points", width: 76, align: "right", className: "tabular-nums" },
              {
                title: "奖励与解锁",
                render: (_, row) => (
                  <div className="space-y-2">
                    {row.unlock?.rewards.length ? (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <Tag
                          className="m-0"
                          color="purple"
                        >
                          奖励
                        </Tag>
                        {row.unlock.rewards.map(({ id, count }) => (
                          <ItemLink
                            key={id}
                            id={id}
                            count={count > 1 ? count : undefined}
                            name={ItemDataById[id].name}
                          />
                        ))}
                      </div>
                    ) : null}
                    {row.unlock?.notes ? <div>{row.unlock.notes}</div> : null}
                    {row.unlock?.href ? (
                      <div>
                        <Link href={row.unlock.href}>{row.unlock.label} →</Link>
                      </div>
                    ) : null}
                    {row.stockCount ? (
                      <Button
                        type="link"
                        className="h-auto p-0"
                        href="#商店解锁"
                        onClick={() => selectLevel(row.level)}
                      >
                        查看 {row.stockCount} 条商品记录
                      </Button>
                    ) : null}
                    {!row.unlock && !row.stockCount ? "—" : null}
                  </div>
                ),
              },
            ]}
          />
        </div>
      </section>
      <section>
        <h2
          id="商店解锁"
          className="scroll-mt-24"
        >
          商店解锁
        </h2>
        <div className="mx-auto max-w-6xl">
          <div className="mb-3 text-sm text-gray-600">
            {region}。选择一个等级，查看在该等级加入的固定商品与每日随机候选。部分商品还有心愿、追加内容或购买记录条件。
          </div>
          <div className="mb-3 grid grid-cols-2 gap-2 rounded-xl border border-purple-100 bg-gray-50 p-3 sm:flex sm:flex-wrap">
            <Select
              aria-label="商品解锁等级"
              className="w-full sm:w-32"
              value={level}
              options={levelOptions}
              onChange={selectLevel}
            />
            <Select
              aria-label="商品类型"
              className="w-full sm:w-36"
              placeholder="全部商品类型"
              value={random}
              allowClear
              options={[
                { value: "fixed", label: "固定商品" },
                { value: "daily", label: "每日随机" },
              ]}
              onChange={(value) => {
                setRandom(value);
                setPage(1);
              }}
            />
            <Input
              aria-label="搜索解锁商品"
              className="col-span-2 w-full sm:max-w-72"
              placeholder="搜索商品名称或条件"
              value={query}
              allowClear
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
            />
          </div>
          <Table
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            columns={shopColumns(Boolean(md))}
            rowKey="key"
            dataSource={matches}
            pagination={{ ...GuidePagination, current: page, onChange: setPage, pageSize: 20, showSizeChanger: false }}
          />
          <div className="mt-3">
            <Link href="/shop-list">查看全部商店商品 →</Link>
          </div>
        </div>
      </section>
    </>
  );
}

export default withPageTheme(Ranks);
