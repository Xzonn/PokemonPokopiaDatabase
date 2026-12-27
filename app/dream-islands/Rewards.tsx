import { Collapse, Table, type TableColumnsType, Tag } from "antd";
import { useEffect, useEffectEvent, useState } from "react";

import { HabitatLink } from "@/components/habitat/HabitatLink";
import { ItemLink } from "@/components/item/ItemLink";
import { PokemonLink } from "@/components/pokemon/PokemonLink";
import { GuideIntro, percent } from "@/components/site/GuideTable";
import { Underground } from "@/components/site/Underground";
import { DreamHints, DreamTreasure } from "@/data/dream-island";
import type { DreamIslands } from "@/data/dream-island";
import { dig } from "@/data/field-rewards.json";
import { ItemDataById } from "@/data/item";
import { TableCommonProps } from "@/utils/consts";

import { type BallGroup, MapPokeBalls } from "../MapPokeBalls";
import { withPageTheme } from "../layout";

const treasuresByPool = Map.groupBy(DreamTreasure, ({ pool }) => pool);
const hintsByGroup = Map.groupBy(DreamHints, ({ group }) => group);
const probabilityColumn = (total: number) => ({
  title: "组内概率",
  key: "probability",
  width: 108,
  align: "right" as const,
  sorter: (a: { weight: number }, b: { weight: number }) => a.weight - b.weight,
  defaultSortOrder: "descend" as const,
  render: (_: unknown, row: { weight: number }) => (
    <strong className="tabular-nums">{percent(row.weight / total)}</strong>
  ),
});

function DreamIslandDetail({
  island: { id, name, dolls, rarePokemon, materials, pools },
  balls,
}: {
  island: (typeof DreamIslands)[number];
  balls: BallGroup[];
}) {
  const ballPools = new Set(balls.map((ball) => ball.pool));
  const treasureGroups = pools
    .filter((pool) => !ballPools.has(pool))
    .map((pool) => ({ pool, rows: treasuresByPool.get(pool)! }));
  const groups = [
    ...new Set(balls.flatMap(({ rows }) => rows.filter(({ type }) => type === "栖息地提示").map(({ id }) => id))),
  ];
  const hintLabels = new Map(groups.map((group, index) => [group, `提示组合 ${index + 1}`]));
  const [openHints, setOpenHints] = useState<string[]>([]);
  const [jumpTarget, setJumpTarget] = useState("");

  const showAnchor = useEffectEvent(() => {
    const hash = window.location.hash.slice(1);
    if (!hash.startsWith("hint-") || !hintLabels.has(Number(hash.slice(5)))) return;
    setOpenHints((open) => (open.includes(hash) ? open : [...open, hash]));
    setJumpTarget(hash);
  });
  useEffect(() => {
    const handleHash = () => showAnchor();
    handleHash();
    window.addEventListener("hashchange", handleHash);
    return () => window.removeEventListener("hashchange", handleHash);
  }, []);

  useEffect(() => {
    if (!jumpTarget) return;
    const frame = window.requestAnimationFrame(() => document.getElementById(jumpTarget)?.scrollIntoView());
    return () => window.cancelAnimationFrame(frame);
  }, [jumpTarget]);

  return (
    <>
      <GuideIntro title={name}>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="font-semibold">对应玩偶</span>
          {dolls.map((id) => (
            <span
              key={id}
              className="rounded-full border border-purple-100 bg-purple-50 px-3 py-1"
            >
              <ItemLink
                id={id}
                name={ItemDataById[id].name}
              />
            </span>
          ))}
        </div>
        <a
          className="mt-2 inline-block font-semibold"
          href="/dream-islands"
        >
          ← 返回梦岛一览
        </a>
      </GuideIntro>
      {rarePokemon ? (
        <section>
          <h2 id="稀有宝可梦">稀有宝可梦</h2>
          <div className="mx-auto flex max-w-lg flex-wrap items-center justify-center gap-3 rounded-xl border border-purple-100 bg-purple-50 p-3 text-sm">
            <PokemonLink name={rarePokemon} />
            <Tag
              className="m-0"
              color="purple"
            >
              随机出现
            </Tag>
            <span>可在岛上的地下区域寻找。</span>
          </div>
        </section>
      ) : null}
      {materials
        .filter(({ items }) => items.length)
        .map(({ label, items }) => (
          <section key={label}>
            <div className="guide-heading">
              <h2 id={label}>{label}</h2>
              <Tag color="purple">{items.length} 种</Tag>
            </div>
            <div className="guide-grid mx-auto max-w-6xl">
              {items.map((id) => (
                <div
                  key={id}
                  className="guide-tile"
                >
                  <ItemLink
                    id={id}
                    name={ItemDataById[id].name}
                  />
                </div>
              ))}
            </div>
          </section>
        ))}
      {Number(id) === dig.island && <Underground />}
      <section>
        <h2 id="精灵球">精灵球</h2>
        <div className="mx-auto max-w-6xl">
          <div className="mb-3 text-center text-sm text-gray-600">
            坐标以所在模板为准。概率按当前奖池全部候选开放时计算。抽到栖息地提示组合后，再从组合内抽取一种提示。
          </div>
          <MapPokeBalls
            balls={balls}
            hintLabels={hintLabels}
          />
        </div>
      </section>
      <section>
        <div className="guide-heading">
          <h2 id="宝物">宝物</h2>
          <Tag color="purple">{treasureGroups.length} 组</Tag>
        </div>
        <div className="mx-auto max-w-6xl">
          <div className="mb-3 text-center text-sm text-gray-600">概率按同组所列候选均可出现时的一次抽取计算。</div>
          <Collapse
            items={treasureGroups.map(({ pool, rows }, index) => {
              const total = rows.reduce((sum, row) => sum + row.weight, 0);
              const columns: TableColumnsType<(typeof rows)[number]> = [
                {
                  title: "宝物",
                  render: (_, row) =>
                    row.type === 2 ? (
                      <div className="flex flex-wrap items-center gap-1">
                        <a
                          href={`#hint-${row.id}`}
                          onClick={() =>
                            setOpenHints((open) =>
                              open.includes(`hint-${row.id}`) ? open : [...open, `hint-${row.id}`],
                            )
                          }
                        >
                          栖息地{hintLabels.get(row.id)}
                        </a>
                        {row.dlc > 0 && (
                          <Tag
                            className="m-0"
                            color={row.dlc === 1 ? "cyan" : "purple"}
                          >
                            {row.dlc === 1 ? "冒泡泡" : "乐陶陶"}
                          </Tag>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-1">
                        {row.type === 1 && (
                          <Tag
                            color="geekblue"
                            className="m-0"
                          >
                            材料单
                          </Tag>
                        )}
                        <span>
                          <ItemLink
                            id={row.id}
                            name={ItemDataById[row.id].name}
                            count={row.count > 1 ? row.count : undefined}
                          />
                        </span>
                        {row.dlc > 0 && (
                          <Tag
                            className="m-0"
                            color={row.dlc === 1 ? "cyan" : "purple"}
                          >
                            {row.dlc === 1 ? "冒泡泡" : "乐陶陶"}
                          </Tag>
                        )}
                      </div>
                    ),
                },
                probabilityColumn(total),
              ];
              return {
                key: pool,
                label: <strong>宝物组合 {index + 1}</strong>,
                extra: (
                  <Tag
                    color="purple"
                    className="m-0"
                  >
                    {rows.length} 项
                  </Tag>
                ),
                forceRender: true,
                children: (
                  <Table<(typeof rows)[number]>
                    {...TableCommonProps}
                    className="guide-data-table"
                    scroll={{ x: 300 }}
                    rowKey={(row) => `${row.type}-${row.id}-${row.count}`}
                    columns={columns}
                    dataSource={rows}
                    pagination={false}
                  />
                ),
              };
            })}
          />
        </div>
      </section>
      {groups.length > 0 && (
        <section>
          <div className="guide-heading">
            <h2 id="栖息地提示">栖息地提示</h2>
            <Tag color="purple">{groups.length} 组</Tag>
          </div>
          <div className="mx-auto max-w-6xl">
            <div className="mb-3 text-center text-sm text-gray-600">概率按同组所列提示均可出现时计算。</div>
            <Collapse
              activeKey={openHints}
              onChange={(keys) => {
                setOpenHints(keys);
                setJumpTarget("");
              }}
              items={groups.map((group) => {
                const rows = hintsByGroup.get(group)!;
                const total = rows.reduce((sum, row) => sum + row.weight, 0);
                const columns: TableColumnsType<(typeof rows)[number]> = [
                  {
                    title: "栖息地",
                    render: (_, row) => (
                      <HabitatLink
                        id={row.habitat}
                        showDetail={false}
                      />
                    ),
                  },
                  {
                    title: "内容",
                    width: 72,
                    render: (_, row) =>
                      row.dlc ? (
                        <Tag
                          color="geekblue"
                          className="m-0"
                        >
                          {row.dlc === 1 ? "冒泡泡" : "乐陶陶"}
                        </Tag>
                      ) : (
                        "—"
                      ),
                  },
                  probabilityColumn(total),
                ];
                return {
                  key: `hint-${group}`,
                  label: (
                    <strong
                      id={`hint-${group}`}
                      className="scroll-mt-24"
                    >
                      {hintLabels.get(group)}
                    </strong>
                  ),
                  extra: (
                    <Tag
                      color="purple"
                      className="m-0"
                    >
                      {rows.length} 项
                    </Tag>
                  ),
                  forceRender: true,
                  children: (
                    <Table<(typeof rows)[number]>
                      {...TableCommonProps}
                      className="guide-data-table"
                      scroll={{ x: 290 }}
                      columns={columns}
                      rowKey={(row) => `${row.habitat}-${row.dlc}`}
                      dataSource={rows}
                      pagination={false}
                    />
                  ),
                };
              })}
            />
          </div>
        </section>
      )}
    </>
  );
}

export default withPageTheme(DreamIslandDetail);
