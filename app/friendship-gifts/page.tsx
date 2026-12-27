import { Descriptions, Input, Select, Table, type TableColumnsType, Tabs, Tag } from "antd";
import { useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { FriendshipReward } from "@/components/pokemon/FriendshipReward";
import { PokemonCell } from "@/components/pokemon/PokemonCell";
import { GuideIntro, GuidePagination, RelatedGuides, percent } from "@/components/site/GuideTable";
import { FriendshipGifts } from "@/data/friendship-gift";
import { FriendshipRules, RandomGiftGroups } from "@/data/friendship-random-gift";
import { ItemDataById } from "@/data/item";
import { PokemonDataById } from "@/data/pokemon";
import { Link } from "@/utils/components/Link";
import { DescriptionsCommonProps2, TableCommonProps } from "@/utils/consts";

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
    title: "奖励与对话",
    onHeaderCell: () => ({ id: "礼物", className: "scroll-mt-24" }),
    render: (_, row) => <FriendshipReward reward={row} />,
  },
];

const randomColumns: TableColumnsType<(typeof RandomGiftGroups)[number]["gifts"][number]> = [
  {
    title: "礼物",
    render: (_, { item, count }) => (
      <ItemLink
        id={item}
        name={ItemDataById[item].name}
        count={count > 1 ? count : undefined}
      />
    ),
  },
  {
    title: "权重",
    width: 68,
    align: "right",
    className: "tabular-nums text-gray-500",
    dataIndex: "weight",
  },
  {
    title: "组内概率",
    width: 110,
    align: "right",
    className: "tabular-nums",
    defaultSortOrder: "descend",
    sorter: (a, b) => a.weight - b.weight,
    render: (_, row) => percent(row.probability),
  },
];

function RandomGifts() {
  const [group, setGroup] = useState("普通地区");
  const { threshold, feeding, wish, levelUp, afterGift, minutes } = FriendshipRules;
  return (
    <section>
      <h2
        id="random-gifts"
        className="scroll-mt-24"
      >
        随机礼物
      </h2>
      <div className="mx-auto max-w-6xl">
        <div className="mb-3 text-sm leading-relaxed text-gray-600">
          送礼累计值与友好度点数分开计算。有待领取的友好度升级奖励时，优先领取升级奖励。
        </div>
        <Descriptions
          {...DescriptionsCommonProps2}
          className="tabular-nums"
          items={[
            { key: "threshold", label: "累计值门槛", children: threshold },
            { key: "time", label: "时间门槛", children: `${minutes / 60} 小时（${minutes} 分钟）` },
            { key: "feeding", label: "符合条件的喂食", children: `+${feeding}` },
            { key: "wish", label: "完成心愿", children: `+${wish}` },
            { key: "level", label: "友好度升级时", children: `设为 ${levelUp}` },
            { key: "reset", label: "送礼后", children: `重置为 ${afterGift}` },
            { key: "cooldown", label: "共用冷却", children: `所有宝可梦共用 ${FriendshipRules.cooldown} 秒间隔` },
            {
              key: "state",
              label: "送礼限制",
              children: "该宝可梦的城镇心愿正在进行或角色处于受限状态时，暂停随机送礼。",
            },
          ]}
        />
        <div className="mt-4 text-sm leading-relaxed text-gray-600">
          <Link href="/p/192-1">藏饱栗厨</Link>
          在各地都从专属组送礼。其他宝可梦按所在地点选择礼物组。表中概率为触发送礼后抽到该项的概率。
        </div>
        <Tabs
          activeKey={group}
          onChange={setGroup}
          tabBarGutter={16}
          items={RandomGiftGroups.map(({ name, gifts }) => ({
            key: name,
            label: (
              <span className="flex items-center gap-1">
                {name}
                <Tag color="purple">{gifts.length}</Tag>
              </span>
            ),
          }))}
        />
        <Table
          {...TableCommonProps}
          key={group}
          rowKey="item"
          className="guide-data-table"
          scroll={{ x: "100%" }}
          columns={randomColumns}
          dataSource={RandomGiftGroups.find(({ name }) => name === group)!.gifts}
          pagination={GuidePagination}
        />
      </div>
    </section>
  );
}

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
        row.name,
        row.item === undefined ? "" : ItemDataById[row.item].name,
      ].some((name) => name?.toLowerCase().includes(keyword)),
  );

  return (
    <>
      <GuideIntro title="友好度礼物">
        宝可梦达到指定的友好度等级后会赠送礼物或解锁拍照姿势。达到 170 点（10 级）时可触发“心意相通”特殊对话。
        <div className="mt-2">
          <Link href="#random-gifts">查看随机送礼条件与礼物概率 →</Link>
        </div>
      </GuideIntro>
      <section>
        <h2 id="level-rewards">等级奖励</h2>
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
      <RandomGifts />
      <RelatedGuides paths={["/preferences", "/pokemon-list", "/photo-styles", "/trades"]} />
    </>
  );
}

export default withPageTheme(FriendshipGiftPage);
