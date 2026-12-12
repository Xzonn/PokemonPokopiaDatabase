import { Input, Select, Table, type TableColumnsType, Tag } from "antd";
import { useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { PokemonCell } from "@/components/pokemon/PokemonCell";
import { GuideIntro, GuidePagination, RelatedGuides } from "@/components/site/GuideTable";
import { FriendshipGifts } from "@/data/friendship-gift";
import { ItemDataById } from "@/data/item";
import { PokemonDataById } from "@/data/pokemon";
import { TableCommonProps } from "@/utils/consts";

import { withPageTheme } from "../layout";

const rewards = FriendshipGifts.flatMap(({ pokemon, rewards }) =>
  rewards.map((reward) => ({ ...reward, pokemon: PokemonDataById[pokemon], key: `${pokemon}-${reward.level}` })),
).sort((a, b) => a.pokemon.id - b.pokemon.id);
const levels = [...new Set(rewards.map(({ level }) => level))].sort((a, b) => a - b);
const columns: TableColumnsType<(typeof rewards)[number]> = [
  {
    title: "宝可梦",
    onHeaderCell: () => ({ id: "宝可梦", className: "scroll-mt-24" }),
    width: "29%",
    render: (_, row) => <PokemonCell pokemon={row.pokemon} />,
  },
  { title: "等级", width: 52, render: (_, row) => <Tag color="purple">{row.level}</Tag> },
  { title: "所需点数", width: 88, dataIndex: "points", align: "right", sorter: (a, b) => a.points - b.points },
  {
    title: "赠送礼物",
    onHeaderCell: () => ({ id: "礼物", className: "scroll-mt-24" }),
    render: (_, row) =>
      row.item === undefined ? (
        <Tag color="geekblue">姿势：{row.pose}</Tag>
      ) : (
        <ItemLink
          id={row.item}
          name={ItemDataById[row.item].name}
          count={row.count}
        />
      ),
  },
];

function FriendshipGiftPage() {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<number>();
  const keyword = query.trim().toLowerCase();
  const matches = rewards.filter(
    (row) =>
      (level === undefined || row.level === level) &&
      [
        row.pokemon.name,
        row.pokemon.formName,
        row.pose,
        row.item === undefined ? "" : ItemDataById[row.item].name,
      ].some((name) => name?.toLowerCase().includes(keyword)),
  );

  return (
    <>
      <GuideIntro title="友好度礼物">宝可梦达到指定的友好度等级后会赠送礼物。有些等级会解锁拍照姿势。</GuideIntro>
      <section>
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap gap-2 rounded-xl border border-purple-100 bg-gray-50 p-3">
            <Input
              aria-label="搜索宝可梦、礼物或姿势"
              placeholder="搜索宝可梦、礼物或姿势"
              className="w-full sm:max-w-72"
              allowClear
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <Select
              aria-label="友好度等级"
              placeholder="全部等级"
              className="min-w-32"
              allowClear
              value={level}
              onChange={setLevel}
              options={levels.map((value) => ({ value, label: `等级 ${value}` }))}
            />
          </div>
          <Table<(typeof rewards)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            scroll={{ x: 350 }}
            columns={columns}
            rowKey="key"
            dataSource={matches}
            pagination={GuidePagination}
          />
        </div>
      </section>
      <RelatedGuides paths={["/preferences", "/pokemon-list", "/photo-styles", "/trades"]} />
    </>
  );
}

export default withPageTheme(FriendshipGiftPage);
