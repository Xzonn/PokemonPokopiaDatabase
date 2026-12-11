import { ConfigProvider } from "antd";
import zhCN from "antd/locale/zh_CN";
import { ComponentType, PropsWithChildren } from "react";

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

const RootLayout = ({ children, home }: PropsWithChildren<{ home: boolean }>) => (
  <div id="root">
    <TocObserver>
      <Header />
      <div className="relative flex-1 md:flex">
        <Sidebar />
        <main className={home ? "main-home" : undefined}>
          <div className="bg-white sm:rounded-2xl sm:shadow-xl">{children}</div>
        </main>
      </div>
      <Footer />
    </TocObserver>
  </div>
);
export default withPageTheme(RootLayout);
