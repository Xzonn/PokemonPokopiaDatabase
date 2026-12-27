import { FC, Fragment } from "react";

import { HabitatTable } from "@/components";
import { RelatedGuides } from "@/components/site/GuideTable";
import { HabitatData } from "@/data";
import { DEFAULT_TITLE } from "@/utils";

import { withPageTheme } from "../layout";

export const ThemedHabitatTable = withPageTheme(HabitatTable);

export const metadata = {
  title: `栖息地一览 - ${DEFAULT_TITLE}`,
  description: "在《宝可梦 Pokopia》中出现的所有栖息地的列表。",
};

const HabitatListPage: FC = () => (
  <Fragment key="habitat-list">
    <section>
      <h1>栖息地一览</h1>
    </section>

    <section>
      <HabitatTable data={HabitatData} />
    </section>
    <RelatedGuides
      fullWidth
      paths={["/location-list", "/pokemon-list", "/item-list", "/dream-islands"]}
    />
  </Fragment>
);

export default withPageTheme(HabitatListPage);
