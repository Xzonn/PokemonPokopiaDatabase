"use client";

import { PokemonIcon } from "@/components";
import { PokemonDataByName } from "@/data";
import { Link } from "@/utils";

const NotFoundPage = () => (
  <section className="not-found-block">
    <div className="not-found-icon">
      <PokemonIcon pokemon={PokemonDataByName["梦幻"]} />
    </div>
    <h1>页面未找到</h1>
    <p>您访问的页面不存在或已被删除。</p>
    <div className="not-found-actions">
      <Link
        href="/"
        className="not-found-button"
      >
        返回首页
      </Link>
      <button
        type="button"
        onClick={() => window.history.back()}
        className="not-found-button"
      >
        返回上一页
      </button>
    </div>
  </section>
);

export default NotFoundPage;
