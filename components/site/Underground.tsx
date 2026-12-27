import { Collapse, Table } from "antd";

import { dig, finds, fixed } from "@/data/field-rewards.json";
import { ItemDataById } from "@/data/item";
import { Link, TableCommonProps } from "@/utils";

import { percent } from "./GuideTable";
import { ItemLink } from "../item/ItemLink";

const fossils = finds.filter(({ kind }) => kind === "化石");
const cds = finds.filter(({ kind }) => kind === "音乐CD");

export function Underground() {
  return (
    <section>
      <h2 id="发光地面">{dig.name}的发光地面</h2>
      <div className="mx-auto max-w-6xl space-y-3 text-sm leading-relaxed text-gray-700 tabular-nums">
        <div>
          自己寻找和由擅长<Link href={`/specialties#${dig.skill}`}>{dig.skill}</Link>的宝可梦协助寻找共用奖池。
          指定收藏物品登记满 {dig.threshold} 种后，生成寻宝点时有 {percent(dig.priority)}
          的概率提前指定靓丽大遗失物。记得在爆炸前洒水冷却。同一收藏只计一次，例如流星台灯的七种颜色合计为一种。
        </div>
        <Table<(typeof dig.categories)[number]>
          {...TableCommonProps}
          className="guide-data-table"
          sticky={false}
          scroll={undefined}
          pagination={false}
          rowKey="name"
          dataSource={dig.categories}
          columns={[
            { title: "分类", dataIndex: "name" },
            {
              title: "普通抽取",
              width: "27%",
              align: "right",
              className: "tabular-nums",
              render: (_, row) => percent(row.normal),
            },
            {
              title: `登记满 ${dig.threshold} 种后`,
              width: "33%",
              align: "right",
              className: "tabular-nums",
              render: (_, row) => percent(row.advanced),
            },
          ]}
        />
        <div>
          按全部候选开放、权重未衰减且成功取出计算。{fossils.length} 种化石等权，每种每次挖掘约为{" "}
          {(fossils[0].normal * 100).toFixed(4)}% / {(fossils[0].advanced * 100).toFixed(4)}%；
          <Link href="/collectibles">{cds.length} 张音乐 CD</Link>等权，每张为 {percent(cds[0].normal)} /{" "}
          {percent(cds[0].advanced)}。
        </div>
        <div>
          最近 {dig.history} 次普通抽取中，同一类别出现 1 次时权重减半，出现 2 次时权重降至 1。
          下次抽取按调整后的权重重新计算，提前指定的结果不更新历史。
        </div>
        <Collapse
          size="small"
          items={[
            {
              key: "fixed",
              label: `各城镇的固定寻宝点（${fixed.length} 处，尚未拾取时出现）`,
              forceRender: true,
              children: (
                <Table<(typeof fixed)[number]>
                  {...TableCommonProps}
                  className="guide-data-table"
                  sticky={false}
                  scroll={{ x: 620 }}
                  pagination={false}
                  rowKey="coords"
                  dataSource={fixed}
                  columns={[
                    { title: "地点", render: (_, row) => <Link href={`/location-list#${row.town}`}>{row.town}</Link> },
                    { title: "坐标 (X, Y, Z)", dataIndex: "coords", className: "tabular-nums" },
                    {
                      title: "道具",
                      render: (_, row) => (
                        <ItemLink
                          id={row.id}
                          name={ItemDataById[row.id].name}
                          count={row.count > 1 ? row.count : undefined}
                        />
                      ),
                    },
                    {
                      title: "剧情条件",
                      width: "34%",
                      render: (_, row) =>
                        row.wish ? (
                          <>
                            完成心愿<Link href={`/wishes#wish-${row.wish}`}>“{row.name}”</Link>后推进剧情
                            {!!row.area && <div className="text-xs text-gray-600">进入区域 {row.area}</div>}
                          </>
                        ) : (
                          "—"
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
