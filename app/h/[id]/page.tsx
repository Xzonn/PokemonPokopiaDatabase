import { Collapse, Descriptions, Table, Tag } from "antd";
import { Fragment } from "react";

import { HabitatDetail, HabitatIcon, PrevNext } from "@/components";
import { PokemonLink } from "@/components/pokemon/PokemonLink";
import { HabitatData, HabitatDataById, PokemonDataById } from "@/data";
import type { ShopStock } from "@/data/shop";
import { DescriptionsCommonProps, Link, TableCommonProps, getPokemonFullName, renderId } from "@/utils";

import { withPageTheme } from "../../layout";

interface Pickup {
  key: number;
  name: string;
  island: string;
  chance: string;
  groups: string[];
  pokemon: string;
  location: string;
}

interface HabitatProps {
  id: string;
  pickups?: Pickup[];
  shops?: typeof ShopStock;
}

const HabitatDetailPage = ({ id, pickups = [], shops = [] }: HabitatProps) => {
  const habitat = HabitatDataById[+id];
  const towns = pickups.filter((row) => !row.island);
  const islands = pickups.filter((row) => row.island);

  const prevHabitat = HabitatData.find((h) => h.id === habitat.id - 1) || HabitatData[HabitatData.length - 1];
  const nextHabitat = HabitatData.find((h) => h.id === habitat.id + 1) || HabitatData[0];

  return (
    <Fragment key="habitat">
      <section>
        <div className="header-icon">
          <HabitatIcon
            habitat={habitat}
            size={128}
          />
        </div>
        <h1>{habitat.name}</h1>
        <div className="names">
          <div lang="ja">{habitat.japanese}</div>
          <div>{habitat.english}</div>
        </div>
        <div className="description">{habitat?.description || "—"}</div>
      </section>

      <HabitatDetail habitat={habitat} />

      {(pickups.length > 0 || shops.length > 0) && (
        <section>
          <h2 id="提示拾取">栖息地提示获取方式</h2>
          <div className="guide-data-table mx-auto max-w-6xl space-y-3">
            {shops.map(({ id, shop, condition, price }) => (
              <Descriptions
                {...DescriptionsCommonProps}
                key={id}
                items={[
                  { label: "购买地点", children: <Link href={`/shop-list?item=${id}`}>{shop}</Link> },
                  { label: "购买条件", children: condition },
                  {
                    label: "价格",
                    children: (
                      <div className="flex flex-wrap items-center gap-2">
                        <Tag color="gold">{price} 生活币</Tag>
                        <Link href={`/i/${id}`}>查看提示道具</Link>
                      </div>
                    ),
                  },
                ]}
              />
            ))}
            {towns.length > 0 && (
              <Table<Pickup>
                {...TableCommonProps}
                scroll={undefined}
                sticky={false}
                pagination={false}
                rowKey="key"
                dataSource={towns}
                columns={[
                  {
                    title: "固定拾取地点",
                    render: (_, row) => <Link href={`/location-list#${row.name}`}>{row.name}</Link>,
                  },
                  { title: "地图坐标", dataIndex: "location", className: "tabular-nums" },
                  {
                    title: "宝可梦的气息",
                    render: (_, row) => <PokemonLink name={getPokemonFullName(PokemonDataById[row.pokemon])} />,
                  },
                ]}
              />
            )}
            {islands.length > 0 && (
              <Collapse
                size="small"
                items={[
                  {
                    key: "islands",
                    label: "梦岛金色精灵球",
                    extra: <Tag color="gold">{new Set(islands.map((row) => row.island)).size} 种梦岛</Tag>,
                    forceRender: true,
                    children: (
                      <>
                        <div className="mb-2 text-sm text-gray-600">
                          先抽提示组合，再抽组合内的栖息地。下表合计同一奖池中抽到本提示的所有路径，按全部候选开放时计算。
                        </div>
                        <Table<Pickup>
                          {...TableCommonProps}
                          scroll={undefined}
                          sticky={false}
                          pagination={false}
                          rowKey="key"
                          dataSource={islands}
                          columns={[
                            {
                              title: "梦岛",
                              render: (_, row) => <Link href={`/dream-islands/${row.island}#精灵球`}>{row.name}</Link>,
                            },
                            {
                              title: "金色精灵球",
                              render: (_, row) => (
                                <div className="flex flex-wrap items-center gap-2">
                                  <span>{row.location}</span>
                                  {row.groups.map((group, index) => (
                                    <Link
                                      key={group}
                                      href={`/dream-islands/${row.island}#hint-${group}`}
                                    >
                                      提示组合{row.groups.length > 1 ? index + 1 : ""}
                                    </Link>
                                  ))}
                                </div>
                              ),
                            },
                            {
                              title: "抽中概率",
                              dataIndex: "chance",
                              align: "right",
                              className: "tabular-nums",
                              width: 92,
                            },
                          ]}
                        />
                      </>
                    ),
                  },
                ]}
              />
            )}
          </div>
        </section>
      )}

      <PrevNext
        prev={
          prevHabitat
            ? {
                id: renderId(prevHabitat.index),
                name: prevHabitat.name,
                icon: (
                  <HabitatIcon
                    habitat={prevHabitat}
                    size={24}
                  />
                ),
                link: `/h/${prevHabitat.index.toString().padStart(3, "0")}`,
              }
            : null
        }
        next={
          nextHabitat
            ? {
                id: renderId(nextHabitat.index),
                name: nextHabitat.name,
                icon: (
                  <HabitatIcon
                    habitat={nextHabitat}
                    size={24}
                  />
                ),
                link: `/h/${nextHabitat.index.toString().padStart(3, "0")}`,
              }
            : null
        }
      />
    </Fragment>
  );
};

export default withPageTheme(HabitatDetailPage);
