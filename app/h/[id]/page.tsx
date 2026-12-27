import { Collapse, Table } from "antd";
import { Fragment } from "react";

import { HabitatDetail, HabitatIcon, PrevNext } from "@/components";
import { HabitatData, HabitatDataById } from "@/data";
import { Link, TableCommonProps, renderId } from "@/utils";

import { withPageTheme } from "../../layout";

interface Pickup {
  key: number;
  name: string;
  island: string;
  chance: string;
  location: string;
}

const HabitatDetailPage = ({ id, pickups }: { id: string; pickups?: Pickup[] }) => {
  const habitat = HabitatDataById[+id];

  const prevHabitat = HabitatData.find((h) => h.id === habitat.id - 1) || HabitatData[HabitatData.length - 1];
  const nextHabitat = HabitatData.find((h) => h.id === habitat.id + 1) || HabitatData[0];

  return (
    <Fragment key="habitat">
      <section>
        <div className="header-icon">
          <HabitatIcon
            habitat={habitat}
            size={128}
          />
        </div>
        <h1>{habitat.name}</h1>
        <div className="names">
          <div lang="ja">{habitat.japanese}</div>
          <div>{habitat.english}</div>
        </div>
        <div className="description">{habitat?.description || "—"}</div>
      </section>

      <HabitatDetail habitat={habitat} />

      {!!pickups && (
        <section>
          <h2 id="提示拾取">栖息地提示拾取</h2>
          <Collapse
            size="small"
            defaultActiveKey={pickups.length <= 5 ? ["pickups"] : []}
            items={[
              {
                key: "pickups",
                label: pickups[0].island ? "梦岛金色精灵球 · 各奖池全部候选开放时的占比" : "地图固定拾取",
                children: (
                  <Table<Pickup>
                    {...TableCommonProps}
                    className="guide-data-table"
                    scroll={undefined}
                    sticky={false}
                    pagination={false}
                    rowKey="key"
                    dataSource={pickups}
                    columns={[
                      {
                        title: "地点",
                        width: "30%",
                        render: (_, row) => (
                          <Link
                            href={row.island ? `/dream-islands/${row.island}#栖息地提示` : `/location-list#${row.name}`}
                          >
                            {row.name}
                          </Link>
                        ),
                      },
                      { title: "位置", dataIndex: "location", className: "tabular-nums" },
                      {
                        title: "占比",
                        dataIndex: "chance",
                        hidden: !pickups[0].island,
                        align: "right",
                        className: "tabular-nums",
                        width: 80,
                      },
                    ]}
                  />
                ),
              },
            ]}
          />
        </section>
      )}

      <PrevNext
        prev={
          prevHabitat
            ? {
                id: renderId(prevHabitat.index),
                name: prevHabitat.name,
                icon: (
                  <HabitatIcon
                    habitat={prevHabitat}
                    size={24}
                  />
                ),
                link: `/h/${prevHabitat.index.toString().padStart(3, "0")}`,
              }
            : null
        }
        next={
          nextHabitat
            ? {
                id: renderId(nextHabitat.index),
                name: nextHabitat.name,
                icon: (
                  <HabitatIcon
                    habitat={nextHabitat}
                    size={24}
                  />
                ),
                link: `/h/${nextHabitat.index.toString().padStart(3, "0")}`,
              }
            : null
        }
      />
    </Fragment>
  );
};

export default withPageTheme(HabitatDetailPage);
