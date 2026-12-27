import { Table, Tag } from "antd";

import type { BuildingObject } from "@/data/building";
import { ItemDataById } from "@/data/item";
import { TableCommonProps } from "@/utils";

import { ItemLink } from "./ItemLink";

export function BuildingContents({ rows }: { rows: BuildingObject[] }) {
  return (
    <Table<BuildingObject>
      {...TableCommonProps}
      className="guide-data-table"
      sticky={false}
      pagination={false}
      scroll={undefined}
      rowKey={(row) => `${row.kind}-${row.id}`}
      dataSource={rows}
      columns={[
        {
          title: "建成时放置",
          width: "40%",
          className: "tabular-nums",
          render: (_, row) => (
            <div className="flex flex-wrap items-center gap-1.5">
              <Tag color={row.kind === "摆设" ? "purple" : "green"}>{row.kind}</Tag>
              <div>
                <ItemLink
                  id={row.id}
                  name={ItemDataById[row.id].name}
                  count={row.count > 1 ? row.count : undefined}
                />
              </div>
            </div>
          ),
        },
        {
          title: "破坏所得（每件）",
          className: "tabular-nums",
          render: (_, row) => {
            const actions = Object.entries(row.drops);
            if (!actions.length) return "—";
            return (
              <div className="grid gap-1">
                {actions.map(([action, drops]) => (
                  <div
                    key={action}
                    className="flex flex-wrap items-center gap-x-3 gap-y-1"
                  >
                    <span className="text-xs text-gray-600">{action}</span>
                    {drops.map(([id, count, chance]) => (
                      <div key={id}>
                        <ItemLink
                          id={id}
                          name={ItemDataById[id].name}
                          count={count > 1 ? count : undefined}
                        />
                        {chance < 1 && <span className="ml-1 text-xs text-gray-600">{chance * 100}%</span>}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            );
          },
        },
      ]}
    />
  );
}
