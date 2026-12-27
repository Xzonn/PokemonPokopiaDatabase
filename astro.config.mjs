import { extractStyle } from "@ant-design/static-style-extract";
import react from "@astrojs/react";
import tailwind from "@tailwindcss/vite";
import { ConfigProvider } from "antd";
import { defineConfig } from "astro/config";
import { globSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { URL, fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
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
  integrations: [
    react(),
    {
      name: "gzip-html",
      hooks: {
        "astro:build:done": ({ dir }) => {
          const cwd = fileURLToPath(dir);
          for (const file of globSync("**/*.html", { cwd })) {
            const target = join(cwd, "gzip", file);
            mkdirSync(dirname(target), { recursive: true });
            writeFileSync(target, gzipSync(readFileSync(join(cwd, file)), { level: 9 }));
          }
        },
      },
    },
  ],
  vite: { plugins: [tailwind()] },
});
