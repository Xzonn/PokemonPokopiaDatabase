import { Select, Tag } from "antd";
import { FC, Fragment, useState } from "react";

import { PokemonTable } from "@/components";
import { RelatedGuides } from "@/components/site/GuideTable";
import { PokemonData } from "@/data";
import { DEFAULT_TITLE, Link } from "@/utils";

import { withPageTheme } from "../layout";

export const metadata = {
  title: `宝可梦一览 - ${DEFAULT_TITLE}`,
  description: "在《宝可梦 Pokopia》中出现的所有宝可梦的列表。",
};

const flavors = [...new Set(PokemonData.map((pokemon) => pokemon.likedFlavor).filter(Boolean))].map((value) => ({
  value,
}));

const PokemonListPage: FC = () => {
  const [liked, setLiked] = useState<string>();
  const [disliked, setDisliked] = useState<string>();
  const matches = PokemonData.filter(
    (pokemon) => (!liked || pokemon.likedFlavor === liked) && (!disliked || pokemon.dislikedFlavor === disliked),
  );

  return (
    <Fragment key="pokemon-list">
      <section>
        <h1>宝可梦一览</h1>
        <div className="text-center text-sm">
          <Link href="/ranks#图鉴奖励">查看宝可梦登记数量与图鉴完成奖励 →</Link>
        </div>
      </section>

      <section>
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-purple-100 bg-gray-50 p-3">
          <Select
            aria-label="喜欢的味道"
            placeholder="喜欢的味道"
            className="min-w-32 flex-1 sm:max-w-48"
            allowClear
            value={liked}
            onChange={setLiked}
            options={flavors}
            labelRender={({ value }) => `喜欢：${value}`}
          />
          <Select
            aria-label="不喜欢的味道"
            placeholder="不喜欢的味道"
            className="min-w-32 flex-1 sm:max-w-48"
            allowClear
            value={disliked}
            onChange={setDisliked}
            options={flavors}
            labelRender={({ value }) => `不喜欢：${value}`}
          />
          <Tag color="purple">共 {matches.length} 种</Tag>
        </div>
        <PokemonTable data={matches} />
      </section>
      <RelatedGuides paths={["/habitat-list", "/specialties", "/preferences", "/friendship-gifts"]} />
    </Fragment>
  );
};

export default withPageTheme(PokemonListPage);
