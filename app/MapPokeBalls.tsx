import { Collapse, Table, Tag } from "antd";

import { ItemLink } from "@/components/item/ItemLink";
import { percent } from "@/components/site/GuideTable";
import { ItemDataById } from "@/data/item";
import { TableCommonProps } from "@/utils/consts";

import { withPageTheme } from "./layout";

interface Reward {
  id: number;
  type: string;
  count: number;
  position?: string;
  chance?: number;
  dlc?: number;
}

const colors = { 普通精灵球: "red", 金色精灵球: "gold", 紫色精灵球: "purple" };

export interface BallGroup {
  color: keyof typeof colors;
  pool?: number;
  order?: number;
  locations?: string[];
  rows: Reward[];
}

interface Props {
  balls: BallGroup[];
  hintLabels?: Map<number, string>;
}

export function MapPokeBalls({ balls, hintLabels }: Props) {
  return (
    <Collapse
      size="small"
      items={balls.map(({ color, pool, order, locations, rows }) => ({
        key: pool ?? color,
        label: (
          <div className="flex flex-wrap items-center gap-2">
            <Tag color={colors[color]}>{color}</Tag>
            <strong>{order ? `奖池 ${order}` : "固定拾取"}</strong>
            <span className="text-sm text-gray-500">{rows.length} 项</span>
          </div>
        ),
        forceRender: true,
        children: (
          <>
            {!!locations && (
              <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-gray-600 tabular-nums">
                {locations.map((location) => (
                  <span key={location}>{location}</span>
                ))}
              </div>
            )}
            <Table<Reward>
              {...TableCommonProps}
              className="guide-data-table"
              sticky={false}
              scroll={undefined}
              pagination={false}
              rowKey={(row) => `${row.id}-${row.count}-${row.position}`}
              dataSource={rows}
              columns={[
                {
                  title: "获得内容",
                  render: (_, row) => (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {row.type === "栖息地提示" ? (
                        <a href={`#hint-${row.id}`}>栖息地{hintLabels?.get(row.id)}</a>
                      ) : (
                        <>
                          {row.type !== "物品" && <Tag color="geekblue">{row.type}</Tag>}
                          <span>
                            <ItemLink
                              id={row.id}
                              name={ItemDataById[row.id].name}
                              count={row.count > 1 ? row.count : undefined}
                            />
                          </span>
                        </>
                      )}
                      {!!row.dlc && (
                        <Tag color={row.dlc === 1 ? "cyan" : "purple"}>{row.dlc === 1 ? "冒泡泡" : "乐陶陶"}</Tag>
                      )}
                    </div>
                  ),
                },
                pool
                  ? {
                      title: "抽中概率",
                      width: 110,
                      align: "right",
                      className: "tabular-nums",
                      sorter: (a, b) => a.chance! - b.chance!,
                      defaultSortOrder: "descend",
                      render: (_, row) => percent(row.chance!),
                    }
                  : {
                      title: hintLabels ? "模板与坐标" : "地图坐标",
                      dataIndex: "position",
                      width: "42%",
                      className: "tabular-nums",
                    },
              ]}
            />
          </>
        ),
      }))}
    />
  );
}

export const ThemedMapPokeBalls = withPageTheme(MapPokeBalls);
