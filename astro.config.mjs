import { extractStyle } from "@ant-design/static-style-extract";
import react from "@astrojs/react";
import tailwind from "@tailwindcss/vite";
import { ConfigProvider } from "antd";
import { defineConfig } from "astro/config";
import { mkdirSync, writeFileSync } from "node:fs";
import { URL } from "node:url";
import { createElement } from "react";

import { theme } from "./utils/theme.mts";

const generated = new URL("./.astro/", import.meta.url);
mkdirSync(generated, { recursive: true });
const stylesheet = extractStyle((children) => createElement(ConfigProvider, { theme }, children));
writeFileSync(new URL("antd.css", generated), stylesheet);

export default defineConfig({
  srcDir: "./app",
  output: "static",
  outDir: "./out",
  build: { format: "file" },
  trailingSlash: "never",
  prefetch: false,
  integrations: [react()],
  vite: { plugins: [tailwind()] },
});
