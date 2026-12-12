import { TablePaginationConfig } from "antd";
import { useEffect, useEffectEvent, useState } from "react";

import { PaginationConfig } from "@/utils/consts";

const pageSize = 100;

export const GuidePagination: TablePaginationConfig = {
  ...PaginationConfig,
  defaultPageSize: pageSize,
  pageSizeOptions: [100, 200, 500],
  showTotal: (total) => `共 ${total} 条`,
  showLessItems: true,
  responsive: true,
};

export function GuideIntro({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h1>{title}</h1>
      <div className="mx-auto max-w-2xl text-sm leading-relaxed text-gray-600">{children}</div>
    </section>
  );
}

export function useAnchoredPagination(findIndex: (id: string) => number, resetFilters: () => void) {
  const [ready, setReady] = useState(false);
  const [page, setPage] = useState({ current: 1, pageSize, anchor: "" });
  const showAnchor = useEffectEvent(() => {
    const anchor = decodeURI(window.location.hash.slice(1));
    const index = findIndex(anchor);
    if (index < 0) return;
    resetFilters();
    setPage((previous) => ({ ...previous, current: Math.floor(index / previous.pageSize) + 1, anchor }));
  });

  useEffect(() => {
    const onHashChange = () => showAnchor();
    onHashChange();
    setReady(true);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    if (!page.anchor) return;
    const frame = window.requestAnimationFrame(() => document.getElementById(page.anchor)?.scrollIntoView());
    return () => window.cancelAnimationFrame(frame);
  }, [page]);

  const pagination = ready && {
    ...GuidePagination,
    current: page.current,
    pageSize: page.pageSize,
    onChange: (current: number, pageSize: number) => setPage({ current, pageSize, anchor: "" }),
  };
  return { pagination, resetPage: () => setPage((previous) => ({ ...previous, current: 1, anchor: "" })) };
}

export const percent = (value: number) => `${(100 * value).toFixed(2)}%`;
