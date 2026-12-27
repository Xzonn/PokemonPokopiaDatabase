"use client";

import { Collapse, Descriptions, DescriptionsProps, Table, Tag } from "antd";
import { FC, Fragment } from "react";

import { EventData, HabitatDataById, ItemDataById } from "@/data";
import { DittoMovesByTeacher } from "@/data/ditto-move";
import type { FriendshipGifts } from "@/data/friendship-gift";
import type { PokemonTrades } from "@/data/pokemon-trade";
import { Pokemon } from "@/types";
import {
  DescriptionsCommonProps2,
  Link,
  TableCommonProps,
  TimeIcons,
  TypeIcons,
  WeatherIcons,
  getPokemonFullId,
  getPokemonFullName,
  renderId,
} from "@/utils";

import { type AccessoryGroup, PokemonAccessories } from "./Accessories";
import { FriendshipReward } from "./FriendshipReward";
import { type Dialogue, type DialogueLine, SpecialDialogues } from "./SpecialDialogues";
import { TradeTable } from "./TradeTable";
import { EventTable } from "../event/EventTable";
import { HabitatCell, HabitatLink } from "../habitat";
import { ItemLink } from "../item/ItemLink";
import { SpecialityLink } from "../speciality";

const getDescriptions = (pokemon: Pokemon): NonNullable<DescriptionsProps["items"]> => [
  {
    key: "dex",
    label: "图鉴编号",
    children: renderId(pokemon.index),
  },
  {
    key: "category",
    label: "分类",
    children: `${pokemon.category || "？？"}宝可梦`,
  },
  {
    key: "height",
    label: "身高",
    children: `${pokemon.height || "??.?"}m`,
  },
  {
    key: "weight",
    label: "体重",
    children: `${pokemon.weight || "??.?"}kg`,
  },
  {
    key: "types",
    label: "属性",
    children: <TypeIcons types={pokemon.types} />,
  },
  {
    key: "specialties",
    label: "特长",
    children: (
      <div className="flex flex-col">
        {pokemon.specialties.map((s) => (
          <SpecialityLink
            key={s}
            name={s}
          />
        ))}
      </div>
    ),
  },
  {
    key: "time",
    label: "时间",
    children: <TimeIcons time={pokemon.time} />,
  },
  {
    key: "weather",
    label: "天气",
    children: <WeatherIcons weather={pokemon.weather} />,
  },
  {
    key: "favorites",
    label: "喜欢的东西",
    children:
      pokemon.favorites.length > 0
        ? pokemon.favorites.map((name, index) => (
            <Fragment key={name}>
              {index > 0 && " / "}
              <Link href={`/preferences/${name}`}>{name}</Link>
            </Fragment>
          ))
        : "无",
  },
  {
    key: "environment",
    label: "喜欢的环境",
    children: pokemon.environment && <Link href={`/preferences/${pokemon.environment}`}>{pokemon.environment}</Link>,
  },
  {
    key: "likedFlavor",
    label: "喜欢的味道",
    children: pokemon.likedFlavor ? <Link href={`/preferences/${pokemon.flavorTag}`}>{pokemon.likedFlavor}</Link> : "—",
  },
  {
    key: "dislikedFlavor",
    label: "不喜欢的味道",
    children: pokemon.dislikedFlavor || "—",
  },
  {
    key: "habitats",
    label: "栖息地",
    children:
      pokemon.habitats.length > 0
        ? pokemon.habitats.map((l) => (
            <div
              className="icon-wrapper flex-wrap"
              key={l}
            >
              <HabitatCell habitat={HabitatDataById[l]} />
              <div className="whitespace-normal">
                （{HabitatDataById[l].pokemon.find((p) => p.form === getPokemonFullName(pokemon))?.rarity || "普通"}，
                {HabitatDataById[l].detail.map((d, i) => (
                  <Fragment key={i}>
                    {d.alternative ? " 或 " : i === 0 ? null : "、"}
                    <ItemLink
                      name={d.name}
                      count={d.count}
                      id={d.itemId}
                      categoryId={d.categoryId}
                    />
                  </Fragment>
                ))}
                ）
              </div>
            </div>
          ))
        : "无",
    span: 2,
  },
];

interface IProps {
  pokemon: Pokemon;
  cries: [string, string][];
  meetings?: { scene: string; speaker: string; text: string }[];
  speech: { self: string; other: string; titles: Record<string, string>; wishes: { name: string; text: string }[] };
  accessories: AccessoryGroup[];
  bond?: DialogueLine;
  dialogues: Dialogue[];
  moments: { id: number; name: string }[];
  gift?: number;
  offers: typeof PokemonTrades;
  traits: { recommended: string[]; inviteOnly: string[] };
  rewards?: (typeof FriendshipGifts)[number]["rewards"];
}

function scrollToDetailAnchor(anchor: HTMLElement | null) {
  if (!anchor) return;
  const hash = `#${encodeURIComponent(anchor.id)}`;
  if (window.location.hash !== hash) return;
  void document.fonts.ready.then(() => {
    if (anchor.isConnected && window.location.hash === hash) anchor.scrollIntoView();
  });
}

export const PokemonDetail: FC<IProps> = ({
  pokemon,
  cries,
  gift,
  rewards,
  meetings,
  speech,
  accessories,
  bond,
  dialogues,
  moments,
  offers,
  traits,
}) => {
  const knownHabitats = pokemon.habitats;
  const fullName = getPokemonFullName(pokemon);
  const locations = [
    ...new Set(
      pokemon.habitats
        .map((id) => HabitatDataById[id].pokemon.find((p) => p.form === fullName)?.location)
        .filter((loc) => loc && loc !== "全部") as string[],
    ),
  ];
  const relatedEvents = pokemon.isEvent ? EventData.filter((e) => e.pokemon.includes(fullName)) : [];
  const descriptions = getDescriptions(pokemon);
  const taughtMoves = DittoMovesByTeacher.get(fullName);
  const id = getPokemonFullId(pokemon);
  const isAlcremie = id === "30019-1";

  const references = (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {Object.entries(speech.titles).map(([language, title]) => (
        <span key={language}>
          <span className="mr-1 text-gray-500">{language}</span>
          {title}
        </span>
      ))}
    </div>
  );
  descriptions.push({
    key: "pronouns",
    label: speech.other ? "人称" : "自称",
    children: speech.other ? `自称“${speech.self}”，称呼玩家为“${speech.other}”` : references,
  });

  if (traits.recommended.length || traits.inviteOnly.length) {
    const groups = [
      { label: "可推荐", color: "purple", names: traits.recommended },
      { label: "仅可直接邀请", color: "cyan", names: traits.inviteOnly },
    ];
    descriptions.push({
      key: "trend-traits",
      label: "潮流模特特征",
      span: 2,
      children: (
        <div className="grid gap-1">
          {groups.map(({ label, color, names }) =>
            names.length ? (
              <div
                key={label}
                className="flex flex-wrap items-center gap-x-2 gap-y-1"
              >
                <Tag color={color}>{label}</Tag>
                {names.map((name) => (
                  <Link
                    key={name}
                    href={`/trends?trait=${name}#潮流模特`}
                  >
                    {name}
                  </Link>
                ))}
              </div>
            ) : null,
          )}
        </div>
      ),
    });
  }

  if (moments.length) {
    descriptions.push({
      key: "moments",
      label: "最佳瞬间",
      children: moments.map((moment) => (
        <div key={moment.id}>
          <Link href={`/best-moments#moment-${moment.id}`}>{moment.name}</Link>
        </div>
      )),
    });
  }

  if (taughtMoves) {
    descriptions.push({
      key: "ditto-moves",
      label: "传授招式",
      children: (
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {taughtMoves.map((move) => (
            <Link
              key={move.id}
              href={`/ditto-moves#move-${move.id}`}
            >
              {move.name}
            </Link>
          ))}
        </div>
      ),
    });
  }
  if (cries.length > 0) {
    descriptions.push({
      key: "cries",
      label: "叫声",
      children: (
        <div
          id="叫声"
          className="scroll-mt-24"
          ref={scrollToDetailAnchor}
        >
          {cries.map(([label, value]) => (
            <div key={label}>
              {label}：{value}
            </div>
          ))}
        </div>
      ),
    });
  }
  if (gift !== undefined) {
    descriptions.push({
      key: "gift",
      label: (
        <span
          id="赠送的道具"
          className="inline-block scroll-mt-24"
          ref={scrollToDetailAnchor}
        >
          赠送的道具
        </span>
      ),
      children: (
        <ItemLink
          id={gift}
          name={ItemDataById[gift].name}
        />
      ),
    });
  }
  if (isAlcremie || id === "205" || id === "206" || id === "058") {
    descriptions.push({
      key: "trade",
      label: (
        <span
          id="交换"
          className="inline-block scroll-mt-24"
          ref={scrollToDetailAnchor}
        >
          交换
        </span>
      ),
      children:
        id === "058" ? (
          <Link href="/trades#vespiquen">查看甜甜蜜与彩绘家具交换</Link>
        ) : (
          <Link href={isAlcremie ? "/trades#alcremie" : "/trades#gimmighoul"}>
            {isAlcremie ? "查看可交换的饰品" : "查看可交付的道具与随机奖励"}
          </Link>
        ),
    });
  }

  return (
    <>
      <section>
        <p>
          <strong>{pokemon.name}</strong>
          {pokemon.formName ? `（${pokemon.formName}）` : null}是《宝可梦 Pokopia》中登场的宝可梦之一。
          {pokemon.specialties.length > 0 && (
            <>
              它的特长{pokemon.specialties[0] !== "不明" && "是"}
              {pokemon.specialties.map((name, index) => (
                <Fragment key={name}>
                  {index > 0 && "和"}
                  <SpecialityLink name={name} />
                </Fragment>
              ))}
              。
            </>
          )}
          它的栖息地
          {knownHabitats.length === 0 ? (
            "不明"
          ) : (
            <>
              {knownHabitats.length === 1 ? "是" : "包括"}
              {knownHabitats.map((id, index) => (
                <Fragment key={index}>
                  {index === 0 ? null : "、"}
                  <HabitatLink id={id} />
                </Fragment>
              ))}
            </>
          )}
          。
          {(() => {
            switch (pokemon.weather) {
              case "111":
                return "可以在任何天气的";
              case "110":
                return "可以在不下雨的";
              case "100":
                return "可以在晴天的";
              case "001":
                return "可以在下雨的";
              default:
                return "出现天气不明、";
            }
          })()}
          {(() => {
            switch (pokemon.time) {
              case "1111":
                return "任何时间遇到它";
              case "1110":
                return "白天的任何时间遇到它";
              case "0001":
                return "夜晚遇到它";
              default:
                return "出现时间不明";
            }
          })()}
          。{locations.length > 0 ? `它只会在${locations.join("、")}出现。` : null}
        </p>
        <p>
          它喜欢{pokemon.environment}的环境
          {pokemon.favorites.length > 0 && `，以及${pokemon.favorites.join("、")}物品`}
          {pokemon.likedFlavor ? `和${pokemon.likedFlavor}食物` : null}。
        </p>
      </section>

      <section>
        <h2
          id="基本信息"
          className="scroll-mt-24"
        >
          基本信息
        </h2>
        <Descriptions
          {...DescriptionsCommonProps2}
          items={descriptions}
        />
      </section>

      {accessories.length > 0 && <PokemonAccessories groups={accessories} />}
      {offers.length > 0 && (
        <TradeTable
          offers={offers}
          pokemon={id}
        />
      )}
      {relatedEvents.length > 0 && (
        <section>
          <h2
            id="相关活动"
            className="scroll-mt-24"
          >
            相关活动
          </h2>
          <EventTable data={relatedEvents} />
        </section>
      )}
      {!!rewards?.length && (
        <section>
          <h2
            id="friendship"
            className="scroll-mt-24"
          >
            友好度礼物
          </h2>
          <div className="mb-3 text-sm text-gray-600">
            <Link href="/friendship-gifts#random-gifts">随机礼物</Link>
            {id === "192-1" ? "使用藏饱栗厨专属礼物组。" : "根据送礼地点，从普通地区或云岛的礼物中抽取。"}
          </div>
          <Table<(typeof rewards)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            scroll={{ x: "100%" }}
            pagination={false}
            rowKey="level"
            dataSource={rewards}
            columns={[
              { title: "等级", dataIndex: "level", width: 64 },
              { title: "所需点数", dataIndex: "points", align: "right", width: 88 },
              {
                title: "奖励与对话",
                render: (_, reward) =>
                  reward.level === 10 && bond ? (
                    <Collapse
                      size="small"
                      items={[
                        {
                          key: "bond",
                          label: reward.name,
                          forceRender: true,
                          children: (
                            <>
                              <strong className="text-purple-800">{bond.speaker}</strong>
                              <div className="whitespace-pre-line">{bond.text}</div>
                            </>
                          ),
                        },
                      ]}
                    />
                  ) : (
                    <FriendshipReward reward={reward} />
                  ),
              },
            ]}
          />
        </section>
      )}
      {!!meetings && (
        <section>
          <h2 id="初次见面">初次见面</h2>
          <Table
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            pagination={false}
            scroll={{ x: "100%" }}
            dataSource={meetings.map((meeting, key) => ({ ...meeting, key }))}
            columns={[
              {
                title: "场景与说话者",
                width: "32%",
                render: (_, row) => (
                  <div className="space-y-1">
                    <div className="text-sm text-gray-600">{row.scene}</div>
                    <strong>{row.speaker}</strong>
                  </div>
                ),
              },
              { title: "台词", dataIndex: "text", className: "whitespace-pre-line" },
            ]}
          />
        </section>
      )}
      {dialogues.length > 0 && <SpecialDialogues dialogues={dialogues} />}
      {speech.wishes.length > 0 && (
        <section>
          <h2 id="日常心愿台词">日常心愿台词</h2>
          <Descriptions
            size="small"
            bordered
            column={1}
            className="mb-3"
            items={[{ label: "自称", children: references }]}
          />
          <Table
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            pagination={false}
            scroll={{ x: "100%" }}
            rowKey="name"
            dataSource={speech.wishes}
            columns={[
              { title: "心愿类型", dataIndex: "name", width: "32%" },
              { title: "台词", dataIndex: "text", className: "whitespace-pre-line" },
            ]}
          />
        </section>
      )}
    </>
  );
};
