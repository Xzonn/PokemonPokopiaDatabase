import { ComponentProps, Fragment } from "react";

import { ItemDescription, ItemDetail, ItemIcon, PrevNext } from "@/components";
import { ItemData, ItemDataById } from "@/data";

import { withPageTheme } from "../../layout";

const ItemDetailPage = ({ id, related }: { id: string; related: ComponentProps<typeof ItemDetail>["related"] }) => {
  const item = ItemDataById[+id];

  const index = ItemData.indexOf(item);
  const prevItem = ItemData[(index + ItemData.length - 1) % ItemData.length];
  const nextItem = ItemData[(index + 1) % ItemData.length];

  return (
    <Fragment key="item">
      <section>
        <div className="header-icon">
          <ItemIcon
            item={item}
            size={48}
          />
        </div>
        <h1>{related.stock[0]?.habitat ? item.variant : item.name}</h1>
        <div className={related.stock[0]?.habitat ? "names mb-3!" : "names"}>
          <div lang="ja">{item.japanese}</div>
          <div>{item.english}</div>
        </div>
        <ItemDescription
          item={item}
          related={related}
        />
      </section>

      <ItemDetail
        item={item}
        related={related}
      />

      <PrevNext
        prev={
          prevItem
            ? {
                id: prevItem.id.toString().padStart(3, "0"),
                name: prevItem.name,
                icon: (
                  <ItemIcon
                    item={prevItem}
                    size={24}
                  />
                ),
                link: `/i/${prevItem.id}`,
              }
            : null
        }
        next={
          nextItem
            ? {
                id: nextItem.id.toString().padStart(3, "0"),
                name: nextItem.name,
                icon: (
                  <ItemIcon
                    item={nextItem}
                    size={24}
                  />
                ),
                link: `/i/${nextItem.id}`,
              }
            : null
        }
      />
    </Fragment>
  );
};

export default withPageTheme(ItemDetailPage);
