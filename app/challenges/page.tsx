import { Card, Descriptions, Input, Select, Table, type TableColumnsType, Tag } from "antd";
import { useState } from "react";

import { ItemLink } from "@/components/item/ItemLink";
import { GuideActions, GuideIntro, RelatedGuides, useAnchoredPagination } from "@/components/site/GuideTable";
import { SpecialityLink } from "@/components/speciality/SpecialityLink";
import conditionsText from "@/data/challenge-condition.txt?raw";
import challengesText from "@/data/challenge.txt?raw";
import { ItemDataById } from "@/data/item";
import { LocationDataById } from "@/data/location";
import teamText from "@/data/team-challenge.txt?raw";
import { Link } from "@/utils/components/Link";
import { TableCommonProps } from "@/utils/consts";
import { parseTSV } from "@/utils/parser";

import { withPageTheme } from "../layout";

const conditions = new Map(parseTSV(conditionsText, (row) => [Number(row["编号"]), row["说明"]] as const));
const stages = parseTSV(teamText, (row) => ({
  stage: Number(row["关卡"]),
  title: row["目标"],
  items: row["物品"]
    ? row["物品"].split("|").map((pair) => {
        const [id, count] = pair.split(",").map(Number);
        return { id, count };
      })
    : [],
  power: Number(row["电力"]),
  supply: row["供电方式"],
  photo: row["照片"],
  photos: Number(row["张数"]),
  steps: row["领取条件"],
  reward: Number(row["奖励"]),
}));
const finale = stages.at(-1)!;

function TeamRequirements({ stage }: { stage: (typeof stages)[number] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 tabular-nums">
      {stage.items.map(({ id, count }) => (
        <ItemLink
          key={id}
          id={id}
          name={ItemDataById[id].name}
          count={count > 1 ? count : undefined}
        />
      ))}
      {!!stage.power && (
        <div className="flex w-full flex-wrap items-center gap-1">
          <Tag color="gold">电力 {stage.power}</Tag>
          {stage.supply}
        </div>
      )}
      {!!stage.photo && (
        <Tag color="purple">
          {stage.photo} {stage.photos} 张
        </Tag>
      )}
    </div>
  );
}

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
        <GuideActions links={[["#入队挑战", "查看入队挑战与火箭升空 ↓"]]} />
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
      <section>
        <h2
          id="入队挑战"
          className="scroll-mt-24"
        >
          入队挑战
        </h2>
        <div className="mx-auto max-w-6xl space-y-3">
          <div>
            在干巴巴荒野的城镇完成心愿<Link href="/wishes#wish-8">“带宝可梦去墙壁的另一边吧！”</Link>
            后，与巨蔓藤博士一起调查交纳箱。按顺序完成每关的全部要求，领取对应徽章。
          </div>
          <Table<(typeof stages)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            rowKey="stage"
            sticky={false}
            scroll={undefined}
            pagination={false}
            dataSource={stages.slice(0, -1)}
            columns={[
              {
                title: "关卡",
                width: "27%",
                render: (_, row) => (
                  <div className="grid justify-items-start gap-1">
                    <Tag color="purple">第 {row.stage} 关</Tag>
                    <strong>{row.title}</strong>
                  </div>
                ),
              },
              { title: "交纳物品与要求", render: (_, row) => <TeamRequirements stage={row} /> },
              {
                title: "徽章",
                width: "24%",
                render: (_, row) => (
                  <ItemLink
                    id={row.reward}
                    name={ItemDataById[row.reward].name}
                  />
                ),
              },
            ]}
          />
          <Descriptions
            id="rocket"
            className="scroll-mt-24"
            title={`后续剧情 · ${finale.title}`}
            column={1}
            bordered
            size="small"
            items={[
              {
                label: "前置条件",
                children: (
                  <>
                    集齐八枚徽章，完成<Link href="/wishes#wish-88">荒野求雨</Link>，领取
                    <Link href="/ranks#干巴巴荒野的城镇">荒野环境等级纪念品</Link>
                    ，并在亮晶晶空岛的城镇向巨蔓藤博士报告超梦的情况。
                  </>
                ),
              },
              { label: "所需物品", children: <TeamRequirements stage={finale} /> },
              { label: "火箭升空", children: finale.steps },
              {
                label: "获得记录",
                children: (
                  <div className="flex flex-wrap items-center gap-2">
                    <ItemLink
                      id={finale.reward}
                      name={ItemDataById[finale.reward].name}
                    />
                    <Link href="/photo-styles#frame-25">同时解锁相框“回忆”</Link>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </section>
      <RelatedGuides paths={["/wishes", "/ranks", "/specialties", "/shop-list"]} />
    </>
  );
}

export default withPageTheme(ChallengesPage);
