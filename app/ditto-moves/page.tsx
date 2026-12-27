import { Grid, Input, Select, Table, type TableColumnsType, Tag } from "antd";
import { useEffect, useEffectEvent, useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { PokemonLink } from "@/components/pokemon/PokemonLink";
import { GuideIntro, RelatedGuides } from "@/components/site/GuideTable";
import { DittoMoves } from "@/data/ditto-move";
import { ItemDataById } from "@/data/item";
import { Cooking, CookingSummary } from "@/data/item-recipe";
import { LocationDataById } from "@/data/location";
import { PokemonDataByName } from "@/data/pokemon";
import { Link } from "@/utils/components/Link";
import { TableCommonProps } from "@/utils/consts";

import { withPageTheme } from "../layout";

type Move = (typeof DittoMoves)[number];

const typeOptions = [...new Set(DittoMoves.map(({ type }) => type))].map((value) => ({ value }));
const boosts = DittoMoves.filter(({ boost }) => boost).map((move) => ({
  ...move,
  foods: Cooking.filter((dish) => dish.move === move.name),
}));

function MoveUse({ move }: { move: Move }) {
  return (
    <>
      <div>{move.use}</div>
      {move.boost ? (
        <div className="mt-2">
          <Link href={`#boost-${move.id}`}>查看料理强化 →</Link>
        </div>
      ) : null}
    </>
  );
}

function moveColumns(wide: boolean): TableColumnsType<Move> {
  const columns: TableColumnsType<Move> = [
    {
      title: "招式",
      className: "w-[28%] sm:w-[20%] md:w-[16%]",
      render: (_, move) => (
        <div className="space-y-1">
          <strong>{move.name}</strong>
          <div className="text-xs leading-relaxed text-gray-500">
            <div lang="ja">{move.japanese}</div>
            <div lang="en">{move.english}</div>
          </div>
          <Tag
            className="m-0"
            color={move.type === "变身" ? "purple" : move.type === "移动" ? "blue" : "green"}
          >
            {move.type}
          </Tag>
        </div>
      ),
    },
    {
      title: wide ? "习得条件" : "习得条件与用途",
      render: (_, move) => (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <PokemonLink name={move.teacher} />
            <Link href={`/ranks#${LocationDataById[move.region].name}`}>{LocationDataById[move.region].name}</Link>
          </div>
          <div>{move.unlock}</div>
          {move.wish || move.habitat ? (
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
              {move.wish ? <Link href={`/wishes#wish-${move.wish}`}>查看心愿</Link> : null}
              {move.habitat ? <Link href={`/h/${String(move.habitat).padStart(3, "0")}`}>查看栖息地</Link> : null}
            </div>
          ) : null}
          {!wide ? (
            <div className="border-t border-gray-200 pt-2 text-gray-600">
              <MoveUse move={move} />
            </div>
          ) : null}
        </div>
      ),
    },
  ];
  if (wide) {
    columns.push({ title: "用途", className: "w-[34%]", render: (_, move) => <MoveUse move={move} /> });
  }
  return columns;
}

function DittoMoveGuide() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<string>();
  const { md } = Grid.useBreakpoint();
  const revealMove = useEffectEvent(() => {
    const anchor = window.location.hash.slice(1);
    if (!DittoMoves.some(({ id }) => anchor === `move-${id}`)) return;
    setType(undefined);
    setQuery("");
    requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView());
  });
  useEffect(() => {
    const onHash = () => revealMove();
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const keyword = query.trim().toLowerCase();
  const matches = DittoMoves.filter((move) => {
    const teacher = PokemonDataByName[move.teacher];
    return (
      (!type || move.type === type) &&
      [
        move.name,
        move.japanese,
        move.english,
        teacher.name,
        teacher.japanese,
        teacher.english,
        move.unlock,
        move.use,
        move.boost,
      ].some((value) => value?.toLowerCase().includes(keyword))
    );
  });

  return (
    <>
      <GuideIntro title="百变怪招式一览">
        百变怪结识特定的宝可梦或完成他们的心愿后，可以习得改变地形、移动和变身的招式。潜水从 2.0.0 起可习得。
        <div className="mt-2">
          <Link href="#料理强化">查看料理强化 →</Link>
        </div>
      </GuideIntro>
      <section>
        <h2
          id="招式与习得条件"
          className="scroll-mt-24"
        >
          招式与习得条件
        </h2>
        <div className="mx-auto max-w-6xl">
          <div className="mb-3 grid gap-2 rounded-xl border border-purple-100 bg-gray-50 p-3 sm:flex">
            <Input
              className="w-full sm:max-w-80"
              aria-label="搜索招式"
              placeholder="招式、传授宝可梦或用途"
              value={query}
              allowClear
              onChange={(event) => setQuery(event.target.value)}
            />
            <Select
              className="w-full sm:w-40"
              aria-label="招式种类"
              placeholder="全部种类"
              value={type}
              allowClear
              options={typeOptions}
              onChange={setType}
            />
          </div>
          <Table
            {...TableCommonProps}
            className="guide-data-table"
            columns={moveColumns(Boolean(md))}
            rowKey="id"
            pagination={false}
            dataSource={matches}
            onRow={(move) => ({ id: `move-${move.id}`, className: "scroll-mt-24 target:bg-purple-50" })}
          />
        </div>
      </section>
      <section>
        <h2
          id="料理强化"
          className="scroll-mt-24"
        >
          料理强化
        </h2>
        <div className="mx-auto max-w-6xl">
          <div className="mb-3 text-sm text-gray-600 tabular-nums">
            {CookingSummary}画面右下角的黄色计量条表示剩余的强化 PP。
          </div>
          <Table<(typeof boosts)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            rowKey="id"
            pagination={false}
            dataSource={boosts}
            onRow={(move) => ({ id: `boost-${move.id}`, className: "scroll-mt-24 target:bg-purple-50" })}
            columns={[
              {
                title: "招式",
                className: "w-[23%] sm:w-[16%]",
                render: (_, move) => <Link href={`#move-${move.id}`}>{move.name}</Link>,
              },
              {
                title: "强化效果与料理",
                render: (_, move) => (
                  <div className="space-y-2">
                    <div>{move.boost}</div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs tabular-nums">
                      {move.foods.map((food) => (
                        <span
                          key={food.id}
                          className="inline-flex items-center gap-1"
                        >
                          <ItemLink
                            id={food.id}
                            name={ItemDataById[food.id].name}
                          />
                          <span className="text-gray-600">
                            {food.minutes ? `${food.minutes} 分钟` : `${food.uses} 次`}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                ),
              },
            ]}
          />
          <div className="mt-3">
            <Link href="/cooking">查看料理与配方 →</Link>
          </div>
        </div>
      </section>
      <RelatedGuides paths={["/cooking", "/pokemon-list", "/wishes", "/activities"]} />
    </>
  );
}

export default withPageTheme(DittoMoveGuide);
