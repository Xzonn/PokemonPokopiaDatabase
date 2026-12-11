import { ConfigProvider } from "antd";
import zhCN from "antd/locale/zh_CN";
import { ComponentType, PropsWithChildren, useContext } from "react";

import { Footer, Header, Sidebar, TocObserver } from "@/components/site";
import { PathnameContext } from "@/utils";
import { theme } from "@/utils/theme.mts";

const pageTheme = { ...theme, zeroRuntime: true };

export function withPageTheme<P extends object>(Component: ComponentType<P>) {
  return function ThemedPage({ pathname, ...props }: P & { pathname: string }) {
    return (
      <PathnameContext.Provider value={pathname}>
        <ConfigProvider
          locale={zhCN}
          theme={pageTheme}
        >
          <Component {...(props as P)} />
        </ConfigProvider>
      </PathnameContext.Provider>
    );
  };
}

declare global {
  interface Window {
    adsbygoogle?: Record<string, never>[];
  }
}

function loadAd(slot: HTMLModElement | null) {
  if (slot && !slot.dataset.adsbygoogleStatus) {
    (window.adsbygoogle ??= []).push({});
  }
}

const RootLayout = ({ children }: PropsWithChildren) => {
  const pathname = useContext(PathnameContext);
  return (
    <div id="root">
      <TocObserver>
        <Header />
        <div className="relative flex-1 md:flex">
          <Sidebar />
          <main className={pathname === "/" ? "main-home" : undefined}>
            <div className="bg-white sm:rounded-2xl sm:shadow-xl">{children}</div>
            {pathname !== "/404" && (
              <ins
                key={pathname}
                ref={loadAd}
                className="adsbygoogle block"
                data-ad-client="ca-pub-8317643192080236"
                data-ad-slot="2350731395"
                data-ad-format="auto"
                data-full-width-responsive="true"
              />
            )}
          </main>
        </div>
        <Footer />
      </TocObserver>
    </div>
  );
};
export default withPageTheme(RootLayout);
