import { Collapse, Descriptions, Table } from "antd";

import { flowers } from "@/data/field-rewards.json";
import { ItemDataById } from "@/data/item";
import { DescriptionsCommonProps1, Link, TableCommonProps } from "@/utils";

import { ItemLink } from "../item/ItemLink";

const groups = Object.entries(flowers.groups).map(([name, ids]) => ({ name, ids }));
const total = groups.reduce((sum, group) => sum + group.ids.length, 0);

export function GlowingFlowers({ fullWidth }: { fullWidth?: boolean }) {
  return (
    <section>
      <h2 id="发光花朵">发光花朵与甜甜蜜</h2>
      <div className={fullWidth ? "space-y-3 tabular-nums" : "mx-auto max-w-6xl space-y-3 tabular-nums"}>
        <Descriptions {...DescriptionsCommonProps1}>
          <Descriptions.Item label="调查奖励">
            <ItemLink
              id={flowers.item}
              name={ItemDataById[flowers.item].name}
              count={flowers.count}
            />
          </Descriptions.Item>
          <Descriptions.Item label="开放条件">
            完成<Link href={`/wishes#wish-${flowers.wish}`}>“{flowers.name}”</Link>后进入后续剧情，开始检查地表花朵。
            接取玛纳霏的心愿<Link href={`/wishes#wish-${flowers.dive}`}>“{flowers.underwater}”</Link>后，
            在城镇和云岛还可穿过{flowers.liquids}检查下方地面，陆地花朵仍可发光。
          </Descriptions.Item>
          <Descriptions.Item label="每日数量">
            每天 {flowers.reset} 重置，基础 {flowers.base} 处，幸运日（星期日）增加 {flowers.lucky} 处。
            <Link href="/activities#mosslax">苔卡比兽的苦味供品</Link>按稀有度从低到高分别增加
            {flowers.bonus.join("、")} 处，平日同样有效。扣除当天已调查数量后得到剩余额度。
          </Descriptions.Item>
          <Descriptions.Item label="刷新上限">
            候选位置少于 {flowers.minimum} 处时不会刷新。达到门槛后，最多刷新候选位置数的 {flowers.factor * 100}%
            （向下取整），同时受剩余额度和 {flowers.slots} 处上限限制。
          </Descriptions.Item>
          <Descriptions.Item label="位置间距">
            随机抽取 {flowers.slots} 次，允许重复。相距不超过 {flowers.distance} 格的位置只保留一处，
            优先保留已登记的位置，实际数量可能更少。
          </Descriptions.Item>
        </Descriptions>
        <Collapse
          size="small"
          items={[
            {
              key: "flowers",
              label: `可发光的花朵（${total} 种）`,
              forceRender: true,
              children: (
                <Table<(typeof groups)[number]>
                  {...TableCommonProps}
                  className="guide-data-table"
                  sticky={false}
                  scroll={undefined}
                  pagination={false}
                  rowKey="name"
                  dataSource={groups}
                  columns={[
                    { title: "花朵", dataIndex: "name", width: 94 },
                    {
                      title: "对应道具",
                      render: (_, row) => (
                        <div className="flex flex-wrap gap-x-4 gap-y-1">
                          {row.ids.map((id) => (
                            <ItemLink
                              key={id}
                              id={id}
                              name={`#${id}`}
                            />
                          ))}
                        </div>
                      ),
                    },
                  ]}
                />
              ),
            },
          ]}
        />
      </div>
    </section>
  );
}
