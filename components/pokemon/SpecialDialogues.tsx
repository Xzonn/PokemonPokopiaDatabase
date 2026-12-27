import { Collapse, Table, Tag } from "antd";

import { Link, TableCommonProps } from "@/utils";

import { PokemonLink } from "./PokemonLink";

export type DialogueLine = { speaker: string; text: string };

export type Dialogue = {
  participants: string[];
  lines: DialogueLine[];
  time?: string[];
  weather?: string;
  story?: string;
  link?: [string, string];
};

export function SpecialDialogues({ dialogues }: { dialogues: Dialogue[] }) {
  return (
    <section>
      <h2 id="特殊对话">特殊对话</h2>
      {dialogues.some((talk) => talk.time !== undefined) && (
        <div className="mb-3 text-sm text-gray-600">
          多人对话需要同时满足时段、天气和剧情条件。多个时段或天气任选其一，每组对话只触发一次。
        </div>
      )}
      <Table<Dialogue & { key: number }>
        {...TableCommonProps}
        className="guide-data-table"
        sticky={false}
        scroll={{ x: "100%" }}
        pagination={false}
        rowKey="key"
        dataSource={dialogues.map((talk, key) => ({ ...talk, key }))}
        columns={[
          {
            title: "参与者与条件",
            width: "42%",
            className: "align-top",
            render: (_, talk) => (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  {talk.participants.length ? (
                    talk.participants.map((name) => (
                      <PokemonLink
                        key={name}
                        name={name}
                      />
                    ))
                  ) : (
                    <Tag>系统提示</Tag>
                  )}
                </div>
                {talk.time !== undefined && (
                  <div className="flex flex-wrap gap-1 tabular-nums">
                    {talk.time.length ? (
                      talk.time.map((time) => (
                        <Tag
                          key={time}
                          color="purple"
                        >
                          {time}
                        </Tag>
                      ))
                    ) : (
                      <Tag color="purple">时段不限</Tag>
                    )}
                    <Tag color="blue">{talk.weather || "天气不限"}</Tag>
                  </div>
                )}
                {!!talk.story && <div className="text-sm text-gray-600">{talk.story}</div>}
                {!!talk.link && <Link href={talk.link[1]}>{talk.link[0]}</Link>}
              </div>
            ),
          },
          {
            title: "对话内容",
            render: (_, talk) => (
              <Collapse
                size="small"
                items={[
                  {
                    key: "lines",
                    label: (
                      <span className="tabular-nums">
                        {talk.time ? "多人对话" : "事件对话"} {talk.key + 1}（{talk.lines.length} 句）
                      </span>
                    ),
                    forceRender: true,
                    children: (
                      <div className="space-y-3">
                        {talk.lines.map((line, index) => (
                          <div key={index}>
                            <strong className="text-purple-800">{line.speaker}</strong>
                            <div className="whitespace-pre-line">{line.text}</div>
                          </div>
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
    </section>
  );
}
