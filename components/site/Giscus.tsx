"use client";

import Comments from "@giscus/react";

export const Giscus = () => (
  <section className="giscus">
    <Comments
      host="https://giscus.xzonn.top"
      repo="Xzonn/PokemonPokopiaDatabase"
      repoId="R_kgDORmT12w"
      category="General"
      categoryId="DIC_kwDORmT1284C4cEM"
      mapping="specific"
      term="评论区"
      reactionsEnabled="1"
      emitMetadata="0"
      inputPosition="bottom"
      theme="preferred_color_scheme"
      lang="zh-CN"
    />
  </section>
);
