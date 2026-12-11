import { Fragment } from "react";

import { ItemDataById } from "@/data/item";
import { ItemRecipes as recipes } from "@/data/item-recipe";
import { RecipeBooks } from "@/data/recipe-book";

import { ItemLink } from "./ItemLink";

const methods = ["制作", "料理", "3D打印"];

export function ItemRecipes({ id }: { id: number }) {
  const sources = recipes.filter((recipe) => recipe.item === id);
  const uses = recipes.filter((recipe) => recipe.materials.some((part) => part.id === id));
  const book = RecipeBooks.find((entry) => entry.id === id);
  const books = RecipeBooks.filter((entry) => entry.products.some((product) => product.item === id));

  return (
    <>
      {book && (
        <section>
          <h2>可学会的配方</h2>
          <ul>
            {book.products.map((product) => (
              <li key={product.recipe}>
                <ItemLink
                  id={product.item}
                  name={ItemDataById[product.item].name}
                  count={product.quantity}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
      {books.length > 0 && (
        <section>
          <h2>材料单</h2>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {books.map((entry) => (
              <ItemLink
                key={entry.id}
                id={entry.id}
                name={ItemDataById[entry.id].name}
              />
            ))}
          </div>
        </section>
      )}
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
