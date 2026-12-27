import { Table, type TableColumnsType, Tag } from "antd";

import { ItemLink } from "@/components/item/ItemLink";
import { PokemonLink } from "@/components/pokemon/PokemonLink";
import { GlowingFlowers } from "@/components/site/FieldRefresh";
import { GuideIntro, RelatedGuides } from "@/components/site/GuideTable";
import { ActivityNames, type ActivityReward, ActivityRewards, OfferingEffects, StampRewards } from "@/data/activity";
import { ItemDataById } from "@/data/item";
import { Link } from "@/utils/components/Link";
import { TableCommonProps } from "@/utils/consts";

import { withPageTheme } from "../layout";

const rewardColumns: TableColumnsType<ActivityReward> = [
  { title: "达成条件", dataIndex: "condition" },
  {
    title: "奖励道具",
    width: "35%",
    render: (_, { item }) => (
      <ItemLink
        id={item}
        name={ItemDataById[item].name}
      />
    ),
  },
  { title: "数量", width: 64, align: "right", className: "tabular-nums", dataIndex: "count" },
];

function ActivityPage() {
  return (
    <>
      <GuideIntro title="常驻玩法奖励">
        查看跳大绳与捉迷藏的道具奖励、每周集章可兑换的生活币，以及给苔卡比兽供奉食物的效果。
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link href="#发光花朵">发光花朵与甜甜蜜</Link>
          <Link href="/water-rewards">查看水面闪光与海中漩涡的奖励和概率 →</Link>
        </div>
      </GuideIntro>
      <section>
        <h2 id="jump-rope">{ActivityNames["jump-rope"]}</h2>
        <div className="mx-auto max-w-3xl">
          <div className="mb-3 text-sm leading-relaxed text-gray-600">
            学会<Link href="/ditto-moves#move-jump">跃起</Link>后，与
            <PokemonLink name="妙蛙种子" />
            对话即可游玩。按成功跳过长绳的次数结算，每天最多领取 10 次常驻奖励。
          </div>
          <Table
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            scroll={undefined}
            columns={rewardColumns}
            rowKey="item"
            dataSource={ActivityRewards.filter(({ activity }) => activity === "jump-rope")}
            pagination={false}
          />
        </div>
      </section>
      <section>
        <h2 id="hide-and-sneak">{ActivityNames["hide-and-sneak"]}</h2>
        <div className="mx-auto max-w-3xl">
          <div className="mb-3 text-sm leading-relaxed text-gray-600">
            可以找
            <PokemonLink name="索罗亚" />
            开局，或接受其他宝可梦的邀请。碰到宝可梦中心的电脑即可获胜。途中被发现后会回到起点，最终获胜可得 3
            个；全程没有被发现可得 4 个。
          </div>
          <Table
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            scroll={undefined}
            columns={rewardColumns}
            rowKey="item"
            dataSource={ActivityRewards.filter(({ activity }) => activity === "hide-and-sneak")}
            pagination={false}
          />
        </div>
      </section>
      <section>
        <h2 id="stamp-rally">集章</h2>
        <div className="mx-auto max-w-3xl">
          <div className="mb-3 text-sm leading-relaxed text-gray-600">
            在宝可梦中心的电脑领取印章卡。每天可在自己的电脑盖章，也可以去其他玩家的城镇或云岛盖章。每周五开放兑换，盖满一张卡另有奖励。
          </div>
          <Table
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            scroll={undefined}
            rowKey="stamp"
            columns={[
              {
                title: "印章类别",
                dataIndex: "stamp",
                render: (stamp: string, { bonus }) => (bonus ? <Tag color="purple">{stamp}</Tag> : stamp),
              },
              {
                title: "图案数",
                dataIndex: "designs",
                align: "right",
                className: "tabular-nums",
                render: (designs?: number) => designs ?? "—",
              },
              {
                title: "生活币",
                dataIndex: "coins",
                align: "right",
                className: "tabular-nums",
                render: (coins: number, { bonus }) => `${bonus ? "+" : ""}${coins.toLocaleString("zh-CN")}`,
              },
            ]}
            dataSource={StampRewards}
            pagination={false}
          />
        </div>
      </section>
      <section>
        <h2 id="mosslax">苔卡比兽供奉</h2>
        <div className="mx-auto max-w-3xl">
          <div className="mb-3 text-sm leading-relaxed text-gray-600">
            将食物放在
            <ItemLink
              id={1811}
              name="供品台"
            />
            上献给
            <PokemonLink
              name="卡比兽-1"
              label="苔卡比兽"
            />
            。食物的口味决定效果，依食物稀有度分为轻微、中等、显著三档。可在<Link href="/cooking">料理一览</Link>
            按口味查找料理。
          </div>
          <Table
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            scroll={undefined}
            rowKey="flavor"
            columns={[
              {
                title: "供品口味",
                dataIndex: "flavor",
                width: "36%",
                render: (flavor: string, { color }) => (
                  <Tag
                    className="m-0"
                    color={color}
                  >
                    {flavor}
                  </Tag>
                ),
              },
              { title: "效果", dataIndex: "effect" },
            ]}
            dataSource={OfferingEffects}
            pagination={false}
          />
        </div>
      </section>
      <GlowingFlowers />
      <RelatedGuides paths={["/cooking", "/ditto-moves", "/challenges", "/event-list"]} />
    </>
  );
}

export default withPageTheme(ActivityPage);
