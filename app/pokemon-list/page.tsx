import { FC, Fragment } from "react";

import { PokemonTable } from "@/components";
import { RelatedGuides } from "@/components/site/GuideTable";
import { PokemonData } from "@/data";
import { DEFAULT_TITLE } from "@/utils";

import { withPageTheme } from "../layout";

export const metadata = {
  title: `宝可梦一览 - ${DEFAULT_TITLE}`,
  description: "在《宝可梦 Pokopia》中出现的所有宝可梦的列表。",
};

const PokemonListPage: FC = () => (
  <Fragment key="pokemon-list">
    <section>
      <h1>宝可梦一览</h1>
    </section>

    <section>
      <PokemonTable data={PokemonData} />
    </section>
    <RelatedGuides paths={["/habitat-list", "/specialties", "/preferences", "/friendship-gifts"]} />
  </Fragment>
);

export default withPageTheme(PokemonListPage);
