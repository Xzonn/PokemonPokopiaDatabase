import { Alert, Collapse, Input, Select, Table, type TableColumnsType, Tag } from "antd";
import { useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { PokemonLink } from "@/components/pokemon/PokemonLink";
import {
  GuideIntro,
  GuidePagination,
  RelatedGuides,
  percent,
  useAnchoredPagination,
} from "@/components/site/GuideTable";
import giftsText from "@/data/daily-wish-gift.txt?raw";
import dailyText from "@/data/daily-wish.txt?raw";
import { ItemDataById } from "@/data/item";
import { LocationDataById } from "@/data/location";
import { PokemonData, PokemonDataById } from "@/data/pokemon";
import rewardText from "@/data/wish-reward.txt?raw";
import wishText from "@/data/wish.txt?raw";
import { TableCommonProps } from "@/utils/consts";
import { parseTSV } from "@/utils/parser";
import { getPokemonFullName } from "@/utils/pokemon";

import { withPageTheme } from "../layout";

const roles: Record<string, string> = {
  巨蔓藤: "041-1",
  浅浅丘: "079-1",
  苔卡比兽: "108-1",
  图图犬老师: "119-1",
  嗨high洛托姆: "182-1",
  藏饱栗厨: "192-1",
  巨锻头头: "270-1",
  奶仙啵啵: "30019-1",
};
const namesByPokemon = new Map(
  PokemonData.filter((pokemon) => !pokemon.formName).map((pokemon) => [pokemon.name, pokemon]),
);
const rewards = Map.groupBy(
  parseTSV(rewardText, (row, index) => ({
    key: index,
    wish: `${row["城镇"]}:${row["心愿"]}`,
    stage: row["阶段"],
    type: row["类型"],
    item: Number(row["道具"]),
    count: Number(row["数量"]),
    text: row["说明"],
    weight: row["权重"] ? Number(row["权重"]) : undefined,
  })),
  (reward) => reward.wish,
);
const wishes = parseTSV(wishText, (row) => {
  const entries = rewards.get(`${row["城镇"]}:${row["编号"]}`) ?? [];
  return {
    id: row["编号"],
    town: Number(row["城镇"]),
    name: row["名称"],
    main: row["编号"].startsWith("main-"),
    objective: row["达成条件"],
    recipient: row["交付对象"],
    speech: row["台词"],
    names: row["宝可梦"].split("|").filter(Boolean),
    rewards: entries.filter((reward) => reward.weight === undefined),
    randomPools: Map.groupBy(
      entries.filter((reward) => reward.weight !== undefined),
      (reward) => reward.text,
    ),
  };
});
const towns = [...new Set(wishes.map((wish) => wish.town))];
const firstByTown = new Map(towns.map((town) => [town, wishes.find((wish) => !wish.main && wish.town === town)!.id]));
const daily = parseTSV(dailyText, (row) => ({ id: Number(row["编号"]), text: row["达成条件"], name: row["名称"] }));
const giftPools = Map.groupBy(
  parseTSV(giftsText, (row, key) =>
    row["心愿奖励"].split("|").map((entry) => {
      const [wish, min, max, weight] = entry.split(",").map(Number);
      return { key, item: Number(row["道具"]), story: row["前置剧情"], wish, min, max, weight };
    }),
  ).flat(),
  (gift) => gift.wish,
);

const columns: TableColumnsType<(typeof wishes)[number]> = [
  {
    title: "心愿",
    width: "42%",
    render: (_, wish) => (
      <div className="grid gap-1">
        <div
          id={firstByTown.get(wish.town) === wish.id ? `town-${wish.town}` : undefined}
          className="flex scroll-mt-24 flex-wrap gap-1.5"
        >
          <Tag color="purple">{LocationDataById[wish.town].name}</Tag>
          {!!wish.main && <Tag color="blue">主线</Tag>}
        </div>
        <strong>{wish.name}</strong>
        <div className="flex flex-wrap gap-x-2 gap-y-1">
          {wish.names.length > 0 && (
            <span className="text-gray-500">{wish.names.length === 1 ? "提出者" : "相关宝可梦"}</span>
          )}
          {wish.names.map((name) => {
            const pokemon = PokemonDataById[roles[name]] ?? namesByPokemon.get(name);
            return (
              <div key={name}>
                {pokemon ? (
                  <PokemonLink
                    name={getPokemonFullName(pokemon)}
                    label={name}
                  />
                ) : (
                  name
                )}
              </div>
            );
          })}
        </div>
        {!!wish.recipient && <div className="text-sm text-gray-600">交付对象为{wish.recipient}</div>}
      </div>
    ),
  },
  {
    title: "达成条件与奖励",
    render: (_, wish) => (
      <div className="grid gap-2">
        <div>{wish.objective}</div>
        {!!wish.speech && <div className="border-l-2 border-purple-200 pl-2 text-sm text-gray-600">{wish.speech}</div>}
        {wish.rewards.length > 0 && (
          <div className="grid gap-1 border-t border-gray-100 pt-2">
            {wish.rewards.map((reward) => (
              <div
                key={reward.key}
                className="flex flex-wrap items-center gap-x-1.5 gap-y-1"
              >
                <Tag color={reward.stage === "接取时" ? "blue" : reward.stage === "进行中" ? "gold" : "green"}>
                  {reward.stage} · {reward.type}
                </Tag>
                {reward.item > 0 && (
                  <ItemLink
                    id={reward.item}
                    name={ItemDataById[reward.item].name}
                    count={reward.type !== "制作配方" && reward.count > 1 ? reward.count : undefined}
                  />
                )}
                {reward.type === "制作配方" && reward.count > 1 && (
                  <span className="text-sm text-gray-600">每次制作 {reward.count} 件</span>
                )}
                {!!reward.text && <span>{reward.text}</span>}
              </div>
            ))}
          </div>
        )}
        {wish.randomPools.size > 0 && (
          <Collapse
            size="small"
            items={Array.from(wish.randomPools, ([condition, entries]) => {
              const weightTotal = entries.reduce((sum, reward) => sum + reward.weight!, 0);
              return {
                key: condition,
                label: (
                  <div className="space-y-1">
                    <Tag color="geekblue">{entries[0].stage} · 随机物品</Tag>
                    <div>{condition}</div>
                  </div>
                ),
                forceRender: true,
                children: (
                  <div className="grid gap-2">
                    {entries.map((reward) => (
                      <div
                        key={reward.key}
                        className="flex flex-wrap items-center gap-x-2"
                      >
                        <span>
                          <ItemLink
                            id={reward.item}
                            name={ItemDataById[reward.item].name}
                            count={reward.count > 1 ? reward.count : undefined}
                          />
                        </span>
                        <Tag color="purple">{percent(reward.weight! / weightTotal)}</Tag>
                      </div>
                    ))}
                  </div>
                ),
              };
            })}
          />
        )}
      </div>
    ),
  },
];

function DailyRewards({ id }: { id: number }) {
  const [scenario, setScenario] = useState("cloud");
  const [request, setRequest] = useState<number>();
  const pool = giftPools.get(id)!;
  const excludesRequest = id === 1 || id === 45;
  const eligible = pool.filter((gift) => (scenario !== "town-start" || !gift.story) && gift.item !== request);
  const total = eligible.reduce((sum, gift) => sum + gift.weight, 0);
  const dailyColumns: TableColumnsType<(typeof eligible)[number]> = [
    {
      title: "谢礼道具",
      render: (_, row) => (
        <ItemLink
          id={row.item}
          name={ItemDataById[row.item].name}
        />
      ),
    },
    {
      title: "数量",
      width: 58,
      align: "right",
      render: (_, row) => (row.min === row.max ? row.min : `${row.min}～${row.max}`),
    },
    {
      title: "抽取概率",
      width: 84,
      align: "right",
      sorter: (a, b) => a.weight - b.weight,
      defaultSortOrder: "descend",
      render: (_, row) => <strong className="tabular-nums">{percent(row.weight / total)}</strong>,
    },
    {
      title: "城镇前置条件",
      width: 92,
      render: (_, row) =>
        row.story ? (
          <Tag
            color="purple"
            className="m-0 whitespace-normal"
          >
            随剧情解锁
          </Tag>
        ) : (
          "无"
        ),
    },
  ];

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Select
          aria-label="概率计算场景"
          value={scenario}
          onChange={setScenario}
          className="w-full sm:w-60"
          options={[
            { value: "cloud", label: "云岛" },
            { value: "town-start", label: "城镇 · 只计算无前置条件的谢礼" },
            { value: "town-full", label: "城镇 · 所有前置条件均已满足" },
          ]}
        />
        {excludesRequest ? (
          <Select
            aria-label="本次心愿请求的道具"
            placeholder="选择需排除的请求道具"
            className="w-full sm:w-60"
            allowClear
            showSearch
            optionFilterProp="label"
            value={request}
            onChange={setRequest}
            options={pool.map(({ item }) => ({ value: item, label: ItemDataById[item].name }))}
          />
        ) : null}
      </div>
      {excludesRequest ? (
        <div className="mt-2 text-sm text-gray-600">
          本次请求的道具不参与抽取。如果它在谢礼表中，可以选出后重算概率。
        </div>
      ) : null}
      <Table<(typeof eligible)[number]>
        {...TableCommonProps}
        className="guide-data-table"
        scroll={{ x: 326 }}
        columns={dailyColumns}
        rowKey="key"
        dataSource={eligible}
        pagination={GuidePagination}
      />
    </>
  );
}

function WishesPage() {
  const [town, setTown] = useState<number>();
  const [kind, setKind] = useState("全部心愿");
  const [query, setQuery] = useState("");
  const { pagination, resetPage } = useAnchoredPagination(
    (anchor) =>
      wishes.findIndex((wish) => `wish-${wish.id}` === anchor || (!wish.main && `town-${wish.town}` === anchor)),
    () => {
      setTown(undefined);
      setKind("全部心愿");
      setQuery("");
    },
  );
  const keyword = query.trim().toLowerCase();
  const matches = wishes.filter(
    (wish) =>
      (town === undefined || town === wish.town) &&
      (kind === "全部心愿" || wish.main === (kind === "主线心愿")) &&
      [
        wish.name,
        wish.objective,
        wish.speech,
        ...wish.names,
        ...wish.rewards.flatMap((reward) => [reward.text, reward.item ? ItemDataById[reward.item].name : ""]),
      ].some((text) => text.toLowerCase().includes(keyword)),
  );

  return (
    <>
      <GuideIntro title="愿望一览">
        按地区查看主线与城镇心愿的相关宝可梦、达成条件和奖励。完成居民日常心愿可以提升友好度，也有机会收到谢礼。
      </GuideIntro>
      <section>
        <h2 id="town-wishes">主线与城镇心愿</h2>
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap gap-2 rounded-xl border border-purple-100 bg-gray-50 p-3">
            <Input
              aria-label="搜索心愿、宝可梦或条件"
              placeholder="搜索心愿、宝可梦或条件"
              className="w-full sm:max-w-72"
              allowClear
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                resetPage();
              }}
            />
            <Select
              aria-label="心愿类型"
              value={kind}
              className="min-w-32"
              options={["全部心愿", "主线心愿", "城镇心愿"].map((value) => ({ value, label: value }))}
              onChange={(value) => {
                setKind(value);
                resetPage();
              }}
            />
            <Select
              aria-label="城镇"
              placeholder="全部城镇"
              className="min-w-44"
              allowClear
              value={town}
              onChange={(value) => {
                setTown(value);
                resetPage();
              }}
              options={towns.map((value) => ({ value, label: LocationDataById[value].name }))}
            />
          </div>
          <Table<(typeof wishes)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            scroll={{ x: 350 }}
            rowKey="id"
            columns={columns}
            dataSource={matches}
            pagination={pagination}
            onRow={(wish) => ({ id: `wish-${wish.id}`, className: "scroll-mt-24 target:bg-purple-50" })}
          />
        </div>
      </section>
      <section>
        <h2
          id="居民日常心愿"
          className="scroll-mt-24"
        >
          居民日常心愿
        </h2>
        <div className="mx-auto max-w-6xl space-y-4">
          <Alert
            className="border-purple-200 bg-purple-50"
            title="许愿笺活动与谢礼"
            description={
              <div className="space-y-1 text-sm">
                <div>
                  活动期间，接下心愿时交付{" "}
                  <ItemLink
                    id={432}
                    name={ItemDataById[432].name}
                    count={1}
                  />
                  ，完成后获得{" "}
                  <ItemLink
                    id={433}
                    name={ItemDataById[433].name}
                    count={1}
                  />
                  。
                </div>
                <div>
                  抽中谢礼时，从本次有资格的道具中选一项，并在所列范围内等概率决定数量。城镇的奖池随剧情进度变化，云岛无需满足剧情条件。
                </div>
              </div>
            }
          />
          <Collapse
            accordion
            defaultActiveKey={daily[0].id}
            items={daily.map((wish) => ({
              key: wish.id,
              label: (
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <strong>{wish.name}</strong>
                  <span className="text-sm text-gray-600">{wish.text}</span>
                </div>
              ),
              extra: (
                <Tag
                  color="purple"
                  className="m-0"
                >
                  {new Set(giftPools.get(wish.id)!.map(({ item }) => item)).size} 种谢礼
                </Tag>
              ),
              children: <DailyRewards id={wish.id} />,
              forceRender: true,
            }))}
          />
        </div>
      </section>
      <RelatedGuides paths={["/challenges", "/location-list", "/ranks", "/friendship-gifts"]} />
    </>
  );
}

export default withPageTheme(WishesPage);
