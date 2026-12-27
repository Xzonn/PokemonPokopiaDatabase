import { Button, TablePaginationConfig } from "antd";
import { useContext, useEffect, useEffectEvent, useState } from "react";

import { NAVIGATION_ITEMS } from "@/data/routes";
import { Icon } from "@/utils/components/Icon";
import { Link, PathnameContext } from "@/utils/components/Link";
import { PaginationConfig } from "@/utils/consts";

export const GuidePagination: TablePaginationConfig = {
  ...PaginationConfig,
  showTotal: (total) => `共 ${total} 条`,
  showLessItems: true,
  responsive: true,
};

export function GuideIntro({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h1>{title}</h1>
      <div className="mx-auto max-w-6xl text-sm leading-relaxed text-gray-600">{children}</div>
    </section>
  );
}

export function GuideActions({ links }: { links: [string, string][] }) {
  return (
    <div className="mt-3 flex flex-wrap justify-end gap-2">
      {links.map(([href, label]) => (
        <Button
          key={href}
          href={href}
          color="purple"
          variant="outlined"
          className="h-auto max-w-full whitespace-normal"
        >
          {label}
        </Button>
      ))}
    </div>
  );
}

export function PhotoGuideLinks() {
  const pathname = useContext(PathnameContext);
  const links = [
    { path: "/photo-styles", text: "查看拍照风格与装扮 →" },
    { path: "/best-moments", text: "最佳瞬间与相框奖励 →" },
  ];
  return (
    <nav
      aria-label="拍照攻略"
      className="mt-3 flex flex-wrap justify-center gap-2"
    >
      {links.map(({ path, text }) => {
        const { label, icon } = NAVIGATION_ITEMS.find((item) => item.path === path)!;
        return (
          <Link
            key={path}
            href={path}
            className="aria-[current=page]:border-primary inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white px-4 py-1.5 font-semibold hover:bg-purple-50 aria-[current=page]:bg-purple-100 aria-[current=page]:text-purple-900"
          >
            <Icon
              name={icon}
              size={22}
            />
            {pathname === path ? label : text}
          </Link>
        );
      })}
    </nav>
  );
}

export function RelatedGuides({ paths, fullWidth }: { paths: string[]; fullWidth?: boolean }) {
  return (
    <section
      aria-label="相关攻略"
      className="sm:rounded-b-2xl"
    >
      <div className={fullWidth ? undefined : "mx-auto max-w-6xl"}>
        <div className="mb-3 text-center font-semibold text-gray-700">相关攻略</div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          {paths.map((path) => {
            const { label, icon } = NAVIGATION_ITEMS.find((item) => item.path === path)!;
            return (
              <Link
                key={path}
                href={path}
                className="flex items-center justify-center gap-2 rounded-xl border border-purple-100 bg-white px-2 py-2.5 text-sm font-semibold hover:border-purple-300 hover:bg-purple-50"
              >
                <Icon
                  name={icon}
                  size={26}
                />
                {label}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function useAnchoredPagination(findIndex: (id: string) => number, resetFilters: () => void) {
  const [ready, setReady] = useState(false);
  const [page, setPage] = useState({ current: 1, pageSize: PaginationConfig.defaultPageSize, anchor: "" });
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
