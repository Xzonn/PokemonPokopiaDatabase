import { Fragment } from "react";

import { HabitatDetail, HabitatIcon, PrevNext } from "@/components";
import { HabitatData, HabitatDataById } from "@/data";
import { renderId } from "@/utils";

import { withPageTheme } from "../../layout";

const HabitatDetailPage = ({ id }: { id: string }) => {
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
