import { Checkbox, Collapse, Input, Segmented, Select, Table, Tag } from "antd";
import { useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { GuideIntro, GuidePagination, RelatedGuides, percent } from "@/components/site/GuideTable";
import { HumanRecords } from "@/data/human-record";
import { ItemDataById } from "@/data/item";
import { RecipeBooks } from "@/data/recipe-book";
import { SeabedFlowers, WaterCollection, WaterCrops, WaterRewards } from "@/data/water-reward";
import { Link, TableCommonProps } from "@/utils";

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
  const [opened, setOpened] = useState(unlocks);
  const [met, setMet] = useState(conditions);
  const [learned, setLearned] = useState<number[]>([]);
  const [query, setQuery] = useState("");
  const eligible = (row: { conditions: string[] }) => row.conditions.every((condition) => met.includes(condition));
  const rewards = WaterRewards.filter((row) => row.place === place && row.areas.includes(area));
  const total = rewards.reduce((sum, row) => sum + (eligible(row) ? row.weight : 0), 0);
  const chance = rewards.find((row) => !row.item)!.weight / total;
  const available = candidates.filter(
    (row) =>
      row.places.includes(place) &&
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
          <Table<(typeof rewards)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            rowKey="key"
            scroll={{ x: 366 }}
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
                title: "概率",
                width: 88,
                align: "right",
                className: "tabular-nums",
                sorter: (a, b) => (eligible(a) ? a.weight : 0) - (eligible(b) ? b.weight : 0),
                render: (_, row) => (eligible(row) ? percent(row.weight / total) : "未解锁"),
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
          <div className="mb-3 text-sm leading-relaxed text-gray-600">
            抽中随机收藏物品的概率为 {percent(chance)}。
            {available.length
              ? `当前有 ${available.length} 条等概率记录，共 ${prizes.length} 种物品。套组中还有未学会的配方时可以抽到该套组。`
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
                render: (_, row) => percent(chance * row.probability),
                sorter: (a, b) => a.probability - b.probability,
              },
            ]}
          />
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
