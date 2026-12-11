import { Fragment } from "react";

import { HabitatCategoryIcon, HabitatTable, ItemIconWithName } from "@/components";
import { HabitatCategoryDataById, HabitatData, ItemDataById } from "@/data";

import { withPageTheme } from "../../layout";

const HabitatCategoryPage = ({ id }: { id: string }) => {
  const category = HabitatCategoryDataById[id];

  const habitats = HabitatData.filter((habitat) =>
    habitat.detail.some((material) => material.categoryId === category.id),
  );

  return (
    <Fragment key="habitat-category">
      <section>
        <div className="header-icon">
          <HabitatCategoryIcon
            category={category}
            size={48}
          />
        </div>
        <h1>{category.name}</h1>
        <div className="names">
          <div lang="ja">{category.japanese}</div>
          <div>{category.english}</div>
        </div>
      </section>

      {category.items.length ? (
        <section>
          <h2>包含的道具</h2>
          <div className="flex flex-wrap gap-4 text-center [&>a]:w-24">
            {category.items.map((itemId) => (
              <ItemIconWithName
                key={itemId}
                item={ItemDataById[itemId]}
                link
              />
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <h2>可以组成的栖息地</h2>
        <HabitatTable data={habitats} />
      </section>
    </Fragment>
  );
};

export default withPageTheme(HabitatCategoryPage);
