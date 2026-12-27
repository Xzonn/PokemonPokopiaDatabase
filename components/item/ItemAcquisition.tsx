import { Collapse, Table, Tag } from "antd";

import { ItemDataById } from "@/data/item";
import { Link, TableCommonProps } from "@/utils";

import { ItemLink } from "./ItemLink";
import { GuidePagination, percent } from "../site/GuideTable";

interface Spot {
  method: string;
  count: number;
  note?: string;
  points?: string[];
}

interface Result {
  action: string;
  source?: number;
  object?: string;
  target: number;
  count: number;
  chance?: number;
  rule?: string;
  note?: string;
}

interface Process {
  skill: string;
  seconds: number;
  chance: number;
  branch: string;
  tools: [number, number][];
}

interface Stage {
  seed: number;
  plant: number;
  stage: number;
  normal: number;
  boosted: number;
  condition: string;
  time: string;
}

interface Weather {
  before: number;
  after: number;
  plant: number;
  chance: number;
  range: number;
  open: string;
  pull: [number, number, number, number][];
}

export interface Acquisition {
  places?: { name: string; island: number | null; access: string; rows: Spot[] }[];
  drops?: Result[];
  changes?: Result[];
  processing?: Record<number, Process>;
  printing?: string;
  copy?: number;
  dry?: number;
  growth?: Stage[];
  weather?: Weather[];
}

const table = {
  ...TableCommonProps,
  className: "guide-data-table",
  sticky: false,
  scroll: undefined,
  pagination: false as const,
};

function ObjectLink({ id, count }: { id: number; count?: number }) {
  return (
    <ItemLink
      id={id}
      name={ItemDataById[id].name}
      count={count && count > 1 ? count : undefined}
    />
  );
}

function MapTable({ rows }: { rows: Spot[] }) {
  return (
    <Table<Spot & { key: number }>
      {...table}
      pagination={rows.length > 100 ? GuidePagination : false}
      rowKey="key"
      dataSource={rows.map((row, key) => ({ ...row, key }))}
      columns={[
        {
          title: "类型",
          width: "24%",
          render: (_, row) => (
            <Tag
              color={row.method === "金色精灵球" ? "gold" : row.method === "紫色精灵球" ? "purple" : "blue"}
              className="m-0 whitespace-normal"
            >
              {row.method}
            </Tag>
          ),
        },
        { title: "数量", dataIndex: "count", align: "right", width: 52, className: "tabular-nums" },
        {
          title: "位置与条件",
          render: (_, { note, points }) => (
            <div className="space-y-1 break-words tabular-nums">
              {!!note && <div>{note}</div>}
              {!!points && (
                <div className="flex max-h-36 flex-wrap gap-x-3 gap-y-1 overflow-y-auto">
                  {points.map((point) => (
                    <span key={point}>{point}</span>
                  ))}
                </div>
              )}
            </div>
          ),
        },
      ]}
    />
  );
}

function Places({ places }: { places: NonNullable<Acquisition["places"]> }) {
  const total = places.reduce((sum, place) => sum + place.rows.length, 0);
  return (
    <section>
      <h2
        id="地图拾取与放置"
        className="scroll-mt-24"
      >
        地图拾取与放置
      </h2>
      <Collapse
        size="small"
        defaultActiveKey={total <= 5 ? places.map(({ name }) => name) : []}
        items={places.map(({ name, island, access, rows }) => ({
          key: name,
          label: (
            <div className="flex flex-wrap items-center gap-2">
              <strong>{name}</strong>
              <Tag color="purple">{rows.length} 条</Tag>
              {[...new Set(rows.map((row) => row.method))].map((method) => (
                <Tag key={method}>{method}</Tag>
              ))}
            </div>
          ),
          children: (
            <>
              <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600">
                <Link href={island ? `/dream-islands/${island}` : `/location-list#${name}`}>{name}</Link>
                {access}
              </div>
              <MapTable rows={rows} />
            </>
          ),
        }))}
      />
    </section>
  );
}

function Outcomes({ id, rows, title }: { id: number; rows: Result[]; title: string }) {
  const groups = [
    { label: "获得此道具", entries: rows.filter((row) => row.source !== id) },
    { label: "使用此道具可获得", entries: rows.filter((row) => row.source === id) },
  ].filter(({ entries }) => entries.length);
  const panels = groups.map(({ label, entries }) => ({
    key: label,
    label: (
      <div className="flex flex-wrap items-center gap-2">
        <strong>{label}</strong>
        <Tag color="purple">{entries.length} 条</Tag>
      </div>
    ),
    children: (
      <Table<Result & { key: number }>
        {...table}
        rowKey="key"
        pagination={entries.length > 100 ? GuidePagination : false}
        dataSource={entries.map((row, key) => ({ ...row, key }))}
        columns={[
          {
            title: "物件与结果",
            width: "37%",
            render: (_, row) => (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                {row.source !== id && (
                  <>
                    {row.source ? <ObjectLink id={row.source} /> : row.object}
                    <span className="text-gray-400">→</span>
                  </>
                )}
                <ObjectLink
                  id={row.target}
                  count={row.count}
                />
              </div>
            ),
          },
          {
            title: "操作与条件",
            render: (_, row) => (
              <div className="space-y-1">
                <strong>{row.action}</strong>
                {!!row.note && <div className="text-sm text-gray-600">{row.note}</div>}
              </div>
            ),
          },
          {
            title: "概率",
            width: 90,
            align: "right",
            className: "tabular-nums",
            render: (_, row) => (
              <div className="grid justify-items-end gap-1">
                {row.chance === undefined ? "—" : percent(row.chance)}
                {!!row.rule && (
                  <Tag
                    className="m-0"
                    color={row.rule === "逐项判定" ? "green" : "blue"}
                  >
                    {row.rule}
                  </Tag>
                )}
              </div>
            ),
          },
        ]}
      />
    ),
  }));
  return (
    <section>
      <h2
        id={title}
        className="scroll-mt-24"
      >
        {title}
      </h2>
      {rows.some((row) => row.rule === "逐项判定") && (
        <div className="mb-2 text-sm text-gray-600">
          同一操作中，逐项判定可以同时获得多种物品，抽取一项只会选中一种。
        </div>
      )}
      <Collapse
        size="small"
        items={panels}
        defaultActiveKey={groups.filter(({ entries }) => entries.length <= 8).map(({ label }) => label)}
      />
    </section>
  );
}

function Growth({ rows }: { rows: Stage[] }) {
  return (
    <section>
      <h2
        id="栽培阶段"
        className="scroll-mt-24"
      >
        栽培阶段
      </h2>
      <div className="mb-2 text-sm text-gray-600">
        {!!rows[0].condition && `${rows[0].condition}。`}每天 {rows[0].time} 结算。从播种起累计符合生长条件的次数，
        每株每天可用一次“栽培”加速生长。
      </div>
      <Table<Stage>
        {...table}
        rowKey={(row) => `${row.seed}-${row.stage}`}
        dataSource={rows}
        columns={[
          { title: "种植物", render: (_, row) => <ObjectLink id={row.seed} /> },
          {
            title: "生长阶段",
            render: (_, row) => (
              <div className="flex flex-wrap items-center gap-1">
                <Tag color="green">阶段 {row.stage}</Tag>
                <ObjectLink id={row.plant} />
              </div>
            ),
          },
          { title: "自然生长（次）", dataIndex: "normal", align: "right", className: "tabular-nums", width: "19%" },
          { title: "加速后（次）", dataIndex: "boosted", align: "right", className: "tabular-nums", width: "19%" },
        ]}
      />
    </section>
  );
}

function WeatherGrowth({ rows }: { rows: Weather[] }) {
  const { open, range, pull, plant } = rows[0];
  return (
    <section>
      <h2
        id="天气与地表生成"
        className="scroll-mt-24"
      >
        天气与地表生成
      </h2>
      <div className="mb-3 text-sm text-gray-600">
        {open}后，降雨的随机落点使地形发生有效变化时，正上方一格有机会长出
        <ObjectLink id={plant} />
        。该格必须能放置物件，玩家不能站在上面，同一高度周围 {range} × {range}
        格内不能有同类植株。重复命中未发生变化的地形不会再次抽取。
      </div>
      <Table<Weather>
        {...table}
        rowKey="after"
        dataSource={rows}
        columns={[
          {
            title: "降雨前",
            render: (_, row) => (
              <div className="flex flex-wrap items-center gap-1">
                <ObjectLink id={row.before} />
                {!!ItemDataById[row.before].variant && <Tag>{ItemDataById[row.before].variant}</Tag>}
              </div>
            ),
          },
          {
            title: "湿润后",
            render: (_, row) => (
              <>
                <ObjectLink id={row.after} />
                {row.before === row.after && "（湿润）"}
              </>
            ),
          },
          {
            title: "生成概率",
            align: "right",
            width: 92,
            className: "tabular-nums",
            render: (_, row) => percent(row.chance),
          },
        ]}
      />
      <Table<(typeof pull)[number]>
        {...table}
        className="guide-data-table mt-3"
        rowKey={(row) => row[0]}
        dataSource={pull}
        columns={[
          {
            title: "拔取结果",
            render: (_, [item, count]) => (
              <ObjectLink
                id={item}
                count={count}
              />
            ),
          },
          { title: "拔取概率", align: "right", className: "tabular-nums", render: (_, row) => percent(row[2]) },
          { title: "生成并拔取", align: "right", className: "tabular-nums", render: (_, row) => percent(row[3]) },
        ]}
      />
    </section>
  );
}

export function ItemAcquisition({ id, data }: { id: number; data: Acquisition }) {
  return (
    <>
      {!!data.places?.length && <Places places={data.places} />}
      {!!data.growth && <Growth rows={data.growth} />}
      {!!data.weather && <WeatherGrowth rows={data.weather} />}
      {!!data.drops && (
        <Outcomes
          id={id}
          rows={data.drops}
          title="破坏与物件互动"
        />
      )}
      {!!data.changes && (
        <Outcomes
          id={id}
          rows={data.changes}
          title="地形变化与招式生成"
        />
      )}
    </>
  );
}
