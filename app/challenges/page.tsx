import { Card, Descriptions, Input, Select, Table, type TableColumnsType, Tag } from "antd";
import { useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { GuideIntro, RelatedGuides, useAnchoredPagination } from "@/components/site/GuideTable";
import { SpecialityLink } from "@/components/speciality/SpecialityLink";
import conditionsText from "@/data/challenge-condition.txt?raw";
import challengesText from "@/data/challenge.txt?raw";
import { ItemDataById } from "@/data/item";
import { LocationDataById } from "@/data/location";
import { TableCommonProps } from "@/utils/consts";
import { parseTSV } from "@/utils/parser";

import { withPageTheme } from "../layout";

const conditions = new Map(
  parseTSV(
    conditionsText,
    (row) =>
      [
        Number(row["编号"]),
        row["说明"]
          .replace(/挑战\d+(?=“)/g, "挑战")
          .replace(/委托\d+：/g, "心愿")
          .replace(/主线任务分组\d+（(.+?)）达到阶段\d+/g, "推进主线剧情“$1”")
          .replace(/(心愿“[^”]+”)达到状态\d+/g, "推进$1")
          .replace(/“(.+?)”的获得登记标志已设置/g, "曾获得“$1”")
          .replace(/特殊开放状态\d+已开启/g, "特别谜题开放后")
          .replace(/功能开放标志\d+已开启/g, "解锁相应功能后")
          .replaceAll(" 并且 ", "，并且"),
      ] as const,
  ),
);

function readRule(value: string, label = "") {
  const [count, coins, item, ...requirements] = value.split(",").map(Number);
  return {
    label,
    count,
    coins,
    item,
    requirements: [...new Set(requirements.filter(Boolean))].map((id) => ({
      stages: ["解锁", "显示", "报告"].filter((_, index) => requirements[index] === id).join("、"),
      text: conditions.get(id)!,
    })),
  };
}

const challenges = parseTSV(challengesText, (row) => {
  const region = Number(row["地区"]);
  const place = region === 17 ? "云岛" : region ? LocationDataById[region].name : "";
  const daily = row["每日"] === "1";
  const cloud = row["云岛"];
  const rules =
    cloud && cloud !== "="
      ? [readRule(row["条件与奖励"], "城镇"), readRule(cloud, "云岛")]
      : [readRule(row["条件与奖励"])];
  return {
    id: row["编号"],
    name: row["名称"],
    text: row["说明"],
    place,
    daily,
    rules,
    item: Number(row["目标道具"]),
    skill: row["目标特长"],
    content: row["追加内容"] === "1" ? "冒泡泡" : row["追加内容"] === "2" ? "乐陶陶" : "",
    group: daily ? "每日挑战" : place || "一般挑战",
  };
});
const groups = [...new Set(challenges.map(({ group }) => group))];
const firstByGroup = new Map(groups.map((group) => [group, challenges.find((row) => row.group === group)!.id]));

function RuleValues({ rules, field }: { rules: ReturnType<typeof readRule>[]; field: "coins" | "item" }) {
  return (
    <div className="grid gap-1">
      {rules.map((rule) => (
        <div key={rule.label}>
          {rule.label ? <div className="text-xs text-gray-500">{rule.label}</div> : null}
          {field === "coins" ? (
            <span className="tabular-nums">{rule.coins || "—"}</span>
          ) : rule.item ? (
            <ItemLink
              id={rule.item}
              name={ItemDataById[rule.item].name}
            />
          ) : (
            "—"
          )}
        </div>
      ))}
    </div>
  );
}

const columns: TableColumnsType<(typeof challenges)[number]> = [
  {
    title: "挑战",
    width: 265,
    render: (_, row) => (
      <div className="space-y-1">
        <strong>{row.name}</strong>
        <div
          id={firstByGroup.get(row.group) === row.id ? row.group : undefined}
          className="flex scroll-mt-24 flex-wrap gap-1"
        >
          <Tag color={row.daily ? "purple" : "blue"}>{row.group}</Tag>
          {row.daily && row.place ? <Tag>{row.place}</Tag> : null}
          {row.content ? <Tag color="geekblue">{row.content}</Tag> : null}
        </div>
        <div className="text-gray-600">{row.text}</div>
      </div>
    ),
  },
  {
    title: "目标道具",
    width: 160,
    render: (_, row) =>
      row.item ? (
        <ItemLink
          id={row.item}
          name={ItemDataById[row.item].name}
        />
      ) : (
        "—"
      ),
  },
  { title: "目标特长", width: 100, render: (_, row) => (row.skill ? <SpecialityLink name={row.skill} /> : "—") },
  {
    title: "生活币",
    width: 95,
    align: "right",
    render: (_, row) => (
      <RuleValues
        rules={row.rules}
        field="coins"
      />
    ),
  },
  {
    title: "奖励道具",
    render: (_, row) => (
      <RuleValues
        rules={row.rules}
        field="item"
      />
    ),
  },
];

function ChallengesPage() {
  const [group, setGroup] = useState<string>();
  const [withReward, setWithReward] = useState<boolean>();
  const [query, setQuery] = useState("");
  const { pagination, resetPage } = useAnchoredPagination(
    (anchor) =>
      challenges.findIndex(
        (row) => `challenge-${row.id}` === anchor || (row.group === anchor && firstByGroup.get(row.group) === row.id),
      ),
    () => {
      setGroup(undefined);
      setWithReward(undefined);
      setQuery("");
    },
  );
  const keyword = query.trim().toLowerCase();
  const matches = challenges.filter(
    (row) =>
      (!group || row.group === group || row.place === group) &&
      (withReward === undefined || withReward === row.rules.some((rule) => rule.item > 0)) &&
      [row.name, row.text, row.skill, row.item ? ItemDataById[row.item].name : ""].some((text) =>
        text.toLowerCase().includes(keyword),
      ),
  );

  return (
    <>
      <GuideIntro title="挑战一览">
        按地点或每日挑战查找目标和奖励。展开挑战可查看完成数量、前置条件，以及城镇与云岛的要求。
      </GuideIntro>
      <section>
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap gap-2 rounded-xl border border-purple-100 bg-gray-50 p-3">
            <Input
              aria-label="搜索挑战、道具或特长"
              placeholder="搜索挑战、道具或特长"
              className="w-full sm:max-w-72"
              allowClear
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                resetPage();
              }}
            />
            <Select
              aria-label="挑战分组"
              placeholder="全部挑战"
              className="min-w-36"
              allowClear
              value={group}
              onChange={(value) => {
                setGroup(value);
                resetPage();
              }}
              options={groups.map((value) => ({ value }))}
            />
            <Select
              aria-label="奖励道具"
              placeholder="全部奖励"
              className="min-w-32"
              allowClear
              value={withReward === undefined ? undefined : String(withReward)}
              onChange={(value) => {
                setWithReward(value === undefined ? undefined : value === "true");
                resetPage();
              }}
              options={[
                { label: "有奖励道具", value: "true" },
                { label: "无奖励道具", value: "false" },
              ]}
            />
          </div>
          <div className="mt-3 text-xs text-gray-500 lg:hidden">左右滑动表格可对照目标和奖励。</div>
          <Table<(typeof challenges)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            scroll={{ x: 900 }}
            rowKey="id"
            columns={columns}
            dataSource={matches}
            pagination={pagination}
            onRow={(row) => ({ id: `challenge-${row.id}`, className: "scroll-mt-24 target:bg-purple-50" })}
            expandable={{
              expandIconColumnIndex: 0,
              columnWidth: 42,
              expandedRowRender: (row) => (
                <div className="grid max-w-[min(100%,85vw)] gap-2 sm:grid-cols-2">
                  {row.rules.map((rule) => (
                    <Card
                      key={rule.label}
                      title={rule.label || "完成条件"}
                      size="small"
                    >
                      <Descriptions
                        size="small"
                        column={1}
                        items={[
                          { key: "count", label: "完成数量", children: rule.count },
                          ...(rule.coins > 0 ? [{ key: "coins", label: "生活币", children: rule.coins }] : []),
                          ...(rule.item > 0
                            ? [
                                {
                                  key: "reward",
                                  label: "奖励道具",
                                  children: (
                                    <ItemLink
                                      id={rule.item}
                                      name={ItemDataById[rule.item].name}
                                    />
                                  ),
                                },
                              ]
                            : []),
                          ...rule.requirements.map(({ stages, text }) => ({
                            key: stages,
                            label: stages,
                            children: text,
                          })),
                        ]}
                      />
                    </Card>
                  ))}
                </div>
              ),
            }}
          />
        </div>
      </section>
      <RelatedGuides paths={["/wishes", "/ranks", "/specialties", "/shop-list"]} />
    </>
  );
}

export default withPageTheme(ChallengesPage);
