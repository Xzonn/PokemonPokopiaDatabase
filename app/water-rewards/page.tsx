import { Checkbox, Collapse, Descriptions, Input, Segmented, Select, Table, Tag } from "antd";
import { useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { GuideIntro, GuidePagination, RelatedGuides, percent } from "@/components/site/GuideTable";
import { waterRules } from "@/data/field-rewards.json";
import { HumanRecords } from "@/data/human-record";
import { ItemDataById } from "@/data/item";
import { RecipeBooks } from "@/data/recipe-book";
import { SeabedFlowers, WaterCollection, WaterCrops, WaterRewards } from "@/data/water-reward";
import { DescriptionsCommonProps1, Link, TableCommonProps } from "@/utils";

import { withPageTheme } from "../layout";

const maps = HumanRecords.filter((record) => record.category === 13);
const places = [...new Set(WaterRewards.map((row) => row.place))];
const areas = [...new Set(WaterRewards.flatMap((row) => row.areas))];
const candidates = WaterCollection.filter((row) => !row.probability);
const unlocks = [...new Set(candidates.map((row) => row.area))];
const conditions = [...new Set([...WaterRewards, ...candidates].flatMap((row) => row.conditions))];
const books = new Map(RecipeBooks.map((book) => [book.id, book.products]));
const learnedOptions = [...new Set(candidates.flatMap((row) => books.get(row.item)!))].map((product) => ({
  label: ItemDataById[product.item].name,
  value: product.recipe!,
}));

function WaterRewardsPage() {
  const [place, setPlace] = useState(places[0]);
  const [area, setArea] = useState(areas[0]);
  const [writes, setWrites] = useState(1);
  const [opened, setOpened] = useState(unlocks);
  const [met, setMet] = useState(conditions);
  const [learned, setLearned] = useState<number[]>([]);
  const [query, setQuery] = useState("");
  const eligible = (row: { conditions: string[] }) => row.conditions.every((condition) => met.includes(condition));
  const pool = WaterRewards.filter((row) => row.place === place && row.areas.includes(area));
  const reroll = writes === 1 ? waterRules.reroll : waterRules.double;
  let remaining = pool.reduce((sum, row) => sum + (eligible(row) ? row.weight : 0), 0);
  let reach = 1;
  const rewards = [];
  for (const row of pool) {
    const unlocked = eligible(row);
    const hit = unlocked ? (row.weight + 1) / (remaining + 1) : 0;
    const first = reach * hit;
    reach -= first;
    if (unlocked) remaining -= row.weight;
    rewards.push({ ...row, unlocked, hit, first, probability: first * (1 - reroll) + (row.item ? 0 : reroll) });
  }
  const chance = rewards.find((row) => !row.item)!.probability;
  const collectionPlace = writes === 1 ? "水面闪光" : place;
  const available = candidates.filter(
    (row) =>
      row.places.includes(collectionPlace) &&
      opened.includes(row.area) &&
      eligible(row) &&
      books.get(row.item)!.some((product) => !learned.includes(product.recipe!)),
  );
  const prizes = available.length
    ? Array.from(Map.groupBy(available, (row) => row.item).values(), (rows) => ({
        ...rows[0],
        probability: rows.length / available.length,
      }))
    : WaterCollection.filter((row) => row.probability);
  const matches = (id: number) => ItemDataById[id].name.includes(query.trim());
  return (
    <>
      <GuideIntro title="水面闪光与海中漩涡">
        选择拾取地点和游戏进度，查看每次拾取的获得概率。初始按已开放全部区域、满足全部条件、尚未学会材料单计算。
        <div className="mt-2 flex flex-wrap justify-center gap-4">
          <Link href="#collection">随机收藏物品</Link>
          <Link href="#刷新条件">刷新条件</Link>
          <Link href="/water-rewards#藏宝图">藏宝图与寻宝</Link>
          <Link href="/water-rewards#水中栽培">水中栽培</Link>
        </div>
      </GuideIntro>
      <section>
        <div className="mx-auto max-w-6xl space-y-3">
          <div className="grid gap-3 rounded-xl border border-purple-100 bg-gray-50 p-3">
            <div className="flex flex-wrap items-center gap-2">
              <Segmented
                options={places}
                value={place}
                onChange={setPlace}
              />
              <Select
                aria-label="拾取区域"
                className="min-w-48"
                value={area}
                options={areas.map((value) => ({ value, label: value }))}
                onChange={setArea}
              />
              <Segmented
                options={[
                  { label: "首次写入", value: 1 },
                  { label: "连续写入两次", value: 2 },
                ]}
                value={writes}
                onChange={setWrites}
              />
              <Input
                aria-label="搜索道具或材料单"
                placeholder="搜索道具或材料单"
                className="sm:max-w-56"
                allowClear
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <Collapse
              size="small"
              className="min-w-0 rounded-lg border-purple-100 bg-white"
              items={[
                {
                  key: "progress",
                  label: <strong className="text-purple-800">游戏进度与已学会的材料单</strong>,
                  children: (
                    <div className="grid grid-cols-1 gap-2">
                      <strong>已开放的区域</strong>
                      <Checkbox.Group
                        options={unlocks}
                        value={opened}
                        onChange={setOpened}
                      />
                      <strong>已满足的条件</strong>
                      <Checkbox.Group
                        className="grid gap-1 sm:grid-cols-2"
                        options={conditions}
                        value={met}
                        onChange={setMet}
                      />
                      <Select
                        aria-label="已学会的材料单"
                        className="min-w-0"
                        placeholder="选择已学会的材料单"
                        allowClear
                        mode="multiple"
                        showSearch={{ optionFilterProp: "label" }}
                        options={learnedOptions}
                        value={learned}
                        onChange={setLearned}
                      />
                    </div>
                  ),
                },
              ]}
            />
          </div>
          <div className="space-y-1 text-sm leading-relaxed text-gray-600 tabular-nums">
            <div>
              按进度筛选后，依记录编号从小到大抽取。轮到该项时，命中率为（当前权重＋1）÷（剩余总权重＋1）。
              初抽概率等于前面各项全部落空的概率乘以该项命中率。
            </div>
            <div>
              每次写入位置有 {waterRules.reroll * 100}% 的概率改为随机收藏物品，上次重抽也会让本次必定获得随机收藏物品。
              从空位连续写入两次，至少重抽一次的概率为 {percent(waterRules.double)}。
            </div>
          </div>
          <Table<(typeof rewards)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            rowKey="key"
            scroll={{ x: 620 }}
            pagination={false}
            dataSource={rewards.filter((row) => !row.item || matches(row.item))}
            columns={[
              {
                title: "直接抽取",
                render: (_, row) =>
                  row.item ? (
                    <ItemLink
                      id={row.item}
                      name={ItemDataById[row.item].name}
                      count={row.count > 1 ? row.count : undefined}
                    />
                  ) : (
                    <Link href="#collection">随机收藏物品 ↓</Link>
                  ),
              },
              { title: "出现条件", render: (_, row) => row.conditions.join("、") || "—" },
              { title: "权重", dataIndex: "weight", width: 60, align: "right", className: "tabular-nums" },
              {
                title: "轮到时命中率",
                width: 110,
                align: "right",
                className: "tabular-nums",
                render: (_, row) => (row.unlocked ? percent(row.hit) : "—"),
              },
              {
                title: "初抽概率",
                width: 90,
                align: "right",
                className: "tabular-nums",
                render: (_, row) => (row.unlocked ? percent(row.first) : "—"),
              },
              {
                title: "计入重抽",
                width: 105,
                align: "right",
                className: "tabular-nums",
                sorter: (a, b) => a.probability - b.probability,
                render: (_, row) => (row.unlocked ? percent(row.probability) : "未解锁"),
              },
            ]}
          />
        </div>
      </section>
      <section>
        <h2
          id="collection"
          className="scroll-mt-24"
        >
          随机收藏物品
        </h2>
        <div className="mx-auto max-w-6xl">
          <div className="mb-3 text-sm leading-relaxed text-gray-600 tabular-nums">
            {place === "海中漩涡" && "海中漩涡首次填入空位时按水面筛选收藏物品，覆盖时才按水下筛选。"}
            抽中随机收藏物品的概率为 {percent(chance)}。
            {available.length
              ? `当前按${collectionPlace}筛选，共 ${available.length} 条等概率记录、${prizes.length} 种物品。拾取概率为收藏物品概率乘以该物品的有效记录占比。套组中还有未学会的配方时可以抽到该套组。`
              : "没有符合条件的材料单或套组时，改为获得以下物品。"}
          </div>
          <Table<(typeof prizes)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            rowKey="item"
            scroll={{ x: 366 }}
            pagination={GuidePagination}
            dataSource={prizes.filter(
              (row) => matches(row.item) || books.get(row.item)?.some((product) => matches(product.item)),
            )}
            columns={[
              {
                title: "物品",
                render: (_, row) => (
                  <div>
                    <ItemLink
                      id={row.item}
                      name={ItemDataById[row.item].name}
                    />
                    <div>
                      <Tag color="purple">{row.type}</Tag>
                    </div>
                  </div>
                ),
              },
              {
                title: "开放区域与条件",
                render: (_, row) => [row.area, ...row.conditions].filter(Boolean).join("、") || "—",
              },
              {
                title: "组内概率",
                width: 90,
                align: "right",
                className: "tabular-nums",
                render: (_, row) => percent(row.probability),
              },
              {
                title: "拾取概率",
                width: 90,
                align: "right",
                className: "tabular-nums",
                render: (_, row) => `${(100 * chance * row.probability).toFixed(4)}%`,
                sorter: (a, b) => a.probability - b.probability,
              },
            ]}
          />
        </div>
      </section>
      <section>
        <h2 id="刷新条件">刷新条件</h2>
        <div className="mx-auto max-w-6xl tabular-nums">
          <Descriptions {...DescriptionsCommonProps1}>
            <Descriptions.Item label="开放条件">
              完成<Link href={`/wishes#wish-${waterRules.wish}`}>“{waterRules.name}”</Link>
              后进入后续剧情，开启水面扫描。接取玛纳霏的心愿
              <Link href={`/wishes#wish-${waterRules.dive}`}>“{waterRules.underwater}”</Link>
              时开启水下扫描。
            </Descriptions.Item>
            <Descriptions.Item label="刷新时间">
              每日 {waterRules.reset} 清除两类已调查数量并安排扫描。累计 {waterRules.hours} 小时（含离线时间）后，
              在上次扫描和冷却结束、场景允许刷新时重新扫描。
            </Descriptions.Item>
            <Descriptions.Item label="每日数量">
              水面闪光与海中漩涡每天各有 {waterRules.base} 处。小火龙点燃火堆后，夜间与巨蔓藤博士对话开放幸运日，
              每周日各增加 {waterRules.lucky} 处。
              <Link href="/activities#mosslax">苔卡比兽的苦味供品</Link>
              按稀有度各增加 {waterRules.bonus.join("、")} 处，平日也有效。两类分别扣除已调查数量，最低为 0。
            </Descriptions.Item>
            <Descriptions.Item label="位置间距">
              每类最多 {waterRules.slots} 处。候选少于 {waterRules.minimum} 处时直接使用，否则再随机选择。
              中心须空闲，同类位置相距须超过 {waterRules.distance} 格。
            </Descriptions.Item>
            <Descriptions.Item label="水面闪光">最上层水格上方为空，前后左右四格均有地形。</Descriptions.Item>
            <Descriptions.Item label="海中漩涡">
              中心高度为 {waterRules.height}，周围 {waterRules.space} 格均为水或海水。最上层深度为
              0，梦岛每列只检查起始位置。云岛的下探高度限制适用于水下模式，部分区块豁免。
              <div className="mt-2 grid gap-1 md:grid-cols-2">
                {Object.entries(waterRules.depths).map(([name, { depth, limit }]) => (
                  <div key={name}>
                    {name} {depth} 格{limit !== null && `（下探最低高度 ${limit}）`}
                  </div>
                ))}
              </div>
            </Descriptions.Item>
          </Descriptions>
        </div>
      </section>
      <section>
        <h2
          id="藏宝图"
          className="scroll-mt-24"
        >
          藏宝图
        </h2>
        <div className="mx-auto max-w-6xl space-y-3 text-sm leading-relaxed">
          <div>
            在<Link href="/location-list#冒泡泡海底的城镇">冒泡泡海底的城镇</Link>
            打碎发光的地面时，有机会获得藏宝图。打开“收藏（冒泡泡）”中的
            <Link href="/human-records">人类的记录</Link>即可查看地图。
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
            {maps.map(({ item }) => (
              <div
                className="guide-tile"
                key={item}
              >
                <ItemLink
                  id={item}
                  name={ItemDataById[item].name}
                />
              </div>
            ))}
          </div>
          <div>
            前往地图标记的地方，手持
            <ItemLink name="探宝器" />
            与擅长
            <Link href="/specialties#找东西">找东西</Link>的宝可梦对话，按它提示的方向寻找埋藏的宝物。
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Tag color="purple">每日挑战</Tag>
            <Link href="/challenges#challenge-728">挖掘宝物吧！</Link>
            <span className="tabular-nums">寻宝 1 次，可领取 200 生活币。</span>
          </div>
        </div>
      </section>
      <section>
        <h2
          id="水中栽培"
          className="scroll-mt-24"
        >
          水中栽培
        </h2>
        <div className="mx-auto max-w-6xl space-y-3 text-sm leading-relaxed">
          <div>
            普通作物在水中需要泡沫才能生长。让擅长<Link href="/specialties#滋润">滋润</Link>
            的宝可梦同行，在植物前停留，它就会帮忙加上泡沫。它在闲暇时也会照料附近的水中植物。还可以在作物旁放置
            <ItemLink name="泡泡机" />
            并接通电源。
          </div>
          <div>
            完成太阳珊瑚的心愿<Link href="/wishes#wish-36">“培育田里的植物吧！”</Link>可获得
            <ItemLink
              name="西瓜的种子"
              count={3}
            />
            。
          </div>
          <Table<(typeof WaterCrops)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            scroll={undefined}
            sticky={false}
            rowKey="seed"
            dataSource={WaterCrops}
            pagination={false}
            columns={[
              {
                title: "种子",
                width: "34.5%",
                render: (_, row) => <ItemLink name={ItemDataById[row.seed].name} />,
              },
              {
                title: "生长过程",
                render: (_, row) => (
                  <div className="flex flex-wrap items-center gap-2">
                    {row.stages.map((id, index) => (
                      <div
                        key={id}
                        className="flex items-center gap-1"
                      >
                        <span className="text-gray-500">{index + 1}.</span>
                        <ItemLink
                          id={id}
                          name={ItemDataById[id].name}
                        />
                      </div>
                    ))}
                  </div>
                ),
              },
              {
                title: "收获",
                width: "23%",
                render: (_, row) => <ItemLink name={ItemDataById[row.harvest].name} />,
              },
            ]}
          />
          <h3>海底植物</h3>
          <div>
            <ItemLink
              id={512}
              name="海葡萄的茎"
            />
            能在水中结出
            <ItemLink name="海葡萄" />
            。海底的花可以种在海底或地上。
          </div>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {SeabedFlowers.map(({ seed, flower }) => (
              <div
                className="guide-tile flex items-center gap-2"
                key={seed}
              >
                <ItemLink
                  id={seed}
                  name={ItemDataById[seed].name}
                />
                →
                <ItemLink
                  id={flower}
                  name={ItemDataById[flower].name}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
      <RelatedGuides paths={["/recipe-list", "/appraisals", "/dream-islands", "/item-list"]} />
    </>
  );
}

export default withPageTheme(WaterRewardsPage);
