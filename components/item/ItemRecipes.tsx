import { Table, Tag } from "antd";
import { Fragment } from "react";

import { ItemDataById } from "@/data/item";
import { ItemRecipes as recipes } from "@/data/item-recipe";
import { RecipeBooks } from "@/data/recipe-book";
import { TableCommonProps } from "@/utils/consts";

import type { Acquisition } from "./ItemAcquisition";
import { ItemLink } from "./ItemLink";
import { percent } from "../site/GuideTable";
import { SpecialityLink } from "../speciality/SpecialityLink";

const methods = ["制作", "料理", "3D打印"];

const sourceColors: Record<string, string> = {
  常驻商品: "green",
  每日随机商品: "gold",
  随机收藏物品: "cyan",
  物品掉落: "orange",
  图鉴奖励: "blue",
  材料单套组: "purple",
  取得物品后灵光一闪: "geekblue",
  剧情: "purple",
  城镇心愿: "magenta",
  遗失物鉴定: "volcano",
  活动: "red",
  购买特典: "gold",
  梦岛宝物: "blue",
};

export function RecipeMethod({ method }: { method: string }) {
  return (
    <Tag
      className="m-0 shrink-0 whitespace-normal"
      color={sourceColors[method]}
    >
      {method}
    </Tag>
  );
}

export function RecipeMaterials({ materials, cooking }: Pick<(typeof recipes)[number], "materials" | "cooking">) {
  const ingredients = materials.map(({ id, count }, index) => (
    <Fragment key={id}>
      {index > 0 && "、"}
      {id ? (
        <ItemLink
          id={id}
          name={ItemDataById[id].name}
          count={count > 1 ? count : undefined}
        />
      ) : count > 1 ? (
        `任意追加食材 × ${count}`
      ) : (
        "任意追加食材"
      )}
    </Fragment>
  ));
  return (
    <>
      {ingredients}
      {!!cooking && (
        <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-600">
          {!!cooking.skill && (
            <span>
              需要 <SpecialityLink name={cooking.skill} />
            </span>
          )}
          <span>优先级 {cooking.priority}</span>
        </div>
      )}
    </>
  );
}

export function ItemRecipes({
  id,
  processing,
  printing,
}: { id: number } & Pick<Acquisition, "processing" | "printing">) {
  const book = RecipeBooks.find((entry) => entry.id === id);
  const sources = recipes
    .filter((recipe) => recipe.item === id)
    .map((recipe, key) => ({ ...recipe, key, process: recipe.recipe ? processing?.[recipe.recipe] : undefined }));
  const uses = recipes.filter((recipe) => recipe.materials.some((part) => part.id === id));
  const productsByMethod = methods.flatMap((method, index) => {
    const products = [...new Set(uses.filter((recipe) => recipe.method === index).map((recipe) => recipe.item))];
    return products.length ? [{ method, products }] : [];
  });

  return (
    <>
      {book ? (
        <section>
          <h2
            id="可学会的配方"
            className="scroll-mt-24"
          >
            可学会的配方
          </h2>
          <Table<(typeof book.products)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            scroll={{ x: "100%" }}
            pagination={false}
            rowKey="recipe"
            dataSource={book.products}
            columns={[
              {
                title: "道具",
                render: (_, { item }) => (
                  <ItemLink
                    id={item}
                    name={ItemDataById[item].name}
                  />
                ),
              },
              { title: "产出数量", dataIndex: "quantity", align: "right", width: 88 },
            ]}
          />
        </section>
      ) : null}
      {sources.length > 0 && (
        <section>
          <h2
            id="制作材料"
            className="scroll-mt-24"
          >
            制作材料
          </h2>
          <Table<(typeof sources)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            scroll={{ x: "100%" }}
            pagination={false}
            rowKey="key"
            dataSource={sources}
            columns={[
              {
                title: "制作方式",
                width: "26%",
                render: (_, row) =>
                  row.process ? (
                    <div className="grid justify-items-start gap-1">
                      <Tag color="purple">加工</Tag>
                      <SpecialityLink name={row.process.skill} />
                    </div>
                  ) : (
                    methods[row.method]
                  ),
              },
              { title: "产量", dataIndex: "quantity", align: "right", className: "tabular-nums", width: 55 },
              {
                title: processing || printing ? "所需材料与条件" : "所需材料",
                render: (_, { materials, cooking, process, method }) => (
                  <div className="space-y-1">
                    <RecipeMaterials
                      materials={materials}
                      cooking={cooking}
                    />
                    {!!process && (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600 tabular-nums">
                        {process.tools.length ? (
                          process.tools.map(([tool, seconds]) => (
                            <span key={tool}>
                              <ItemLink
                                id={tool}
                                name={ItemDataById[tool].name}
                              />{" "}
                              {seconds} 秒
                            </span>
                          ))
                        ) : (
                          <span>耗时 {process.seconds} 秒</span>
                        )}
                        {process.chance < 1 && <Tag color="gold">{`${process.branch} ${percent(process.chance)}`}</Tag>}
                      </div>
                    )}
                    {method === 2 && !!printing && <div className="text-sm text-gray-600">{printing}</div>}
                  </div>
                ),
              },
            ]}
          />
        </section>
      )}
      {productsByMethod.length > 0 && (
        <section>
          <h2
            id="材料用途"
            className="scroll-mt-24"
          >
            材料用途
          </h2>
          <Table<(typeof productsByMethod)[number]>
            {...TableCommonProps}
            className="guide-data-table"
            sticky={false}
            scroll={{ x: "100%" }}
            pagination={false}
            rowKey="method"
            dataSource={productsByMethod}
            columns={[
              {
                title: "制作方式",
                dataIndex: "method",
                width: 76,
                onCell: () => ({ style: { verticalAlign: "top" } }),
              },
              {
                title: "成品道具",
                render: (_, { products }) => (
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1 md:grid-cols-3 xl:grid-cols-4">
                    {products.map((item) => (
                      <div key={item}>
                        <ItemLink
                          id={item}
                          name={ItemDataById[item].name}
                        />
                      </div>
                    ))}
                  </div>
                ),
              },
            ]}
          />
        </section>
      )}
    </>
  );
}
