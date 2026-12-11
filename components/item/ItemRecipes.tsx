import { Fragment } from "react";

import { ItemDataById } from "@/data/item";
import { ItemRecipes as recipes } from "@/data/item-recipe";

import { ItemLink } from "./ItemLink";

const methods = ["制作", "料理", "3D打印"];

export function ItemRecipes({ id }: { id: number }) {
  const sources = recipes.filter((recipe) => recipe.item === id);
  const uses = recipes.filter((recipe) => recipe.materials.some((part) => part.id === id));

  return (
    <>
      {sources.length > 0 && (
        <section>
          <h2>制作材料</h2>
          <ul>
            {sources.map((recipe) => (
              <li key={`${recipe.method}-${recipe.recipe}`}>
                {methods[recipe.method]}（产出 × {recipe.quantity}）：
                {recipe.materials.map(({ id, count }, index) => (
                  <Fragment key={id}>
                    {index > 0 && "、"}
                    {id ? (
                      <ItemLink
                        id={id}
                        name={ItemDataById[id].name}
                        count={count}
                      />
                    ) : (
                      `任意追加食材 × ${count}`
                    )}
                  </Fragment>
                ))}
              </li>
            ))}
          </ul>
        </section>
      )}
      {uses.length > 0 && (
        <section>
          <h2>材料用途</h2>
          {methods.map((method, index) => {
            const products = [
              ...new Set(uses.filter((recipe) => recipe.method === index).map((recipe) => recipe.item)),
            ];
            return (
              products.length > 0 && (
                <div key={method}>
                  <h3>{method}</h3>
                  <div className="flex flex-wrap gap-x-4 gap-y-2">
                    {products.map((product) => (
                      <ItemLink
                        key={product}
                        id={product}
                        name={ItemDataById[product].name}
                      />
                    ))}
                  </div>
                </div>
              )
            );
          })}
        </section>
      )}
    </>
  );
}
