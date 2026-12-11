import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import astro from "eslint-plugin-astro";
import imports from "eslint-plugin-import";
import prettier from "eslint-plugin-prettier";
import react from "eslint-plugin-react";
import hooks from "eslint-plugin-react-hooks";
import unusedImports from "eslint-plugin-unused-imports";
import tseslint from "typescript-eslint";

const eslintConfig = defineConfig([
  globalIgnores([".astro/**", ".next/**", "out/**", "build/**", "next-env.d.ts"]),
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    plugins: {
      import: imports,
      prettier: prettier,
      "unused-imports": unusedImports,
    },

    settings: {
      "import/resolver": {
        typescript: {
          project: "./tsconfig.json",
        },
      },
    },

    rules: {
      "prettier/prettier": "error",
      "no-console": "warn",

      "import/order": [
        "warn",
        {
          groups: [["builtin", "external"], "internal", ["parent", "sibling", "index"]],

          alphabetize: {
            order: "asc",
            caseInsensitive: false,
          },

          "newlines-between": "always",
          named: true,
        },
      ],

      "arrow-body-style": "error",
      "prefer-template": "error",

      quotes: [
        "error",
        "double",
        {
          avoidEscape: true,
        },
      ],

      "no-unused-vars": "off",
      "unused-imports/no-unused-imports": "error",

      "unused-imports/no-unused-vars": [
        "warn",
        {
          vars: "all",
          varsIgnorePattern: "^_",
          args: "after-used",
          argsIgnorePattern: "^_",
        },
      ],

      "@typescript-eslint/no-unused-vars": "off",
      "@typescript-eslint/prefer-nullish-coalescing": "off",
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
  {
    ignores: ["**/*.astro", "**/*.astro/**"],
    plugins: { react, "react-hooks": hooks },
    rules: {
      ...hooks.configs.recommended.rules,
      "react/jsx-curly-brace-presence": [
        "error",
        {
          props: "never",
          children: "never",
          propElementValues: "always",
        },
      ],

      "react/jsx-no-leaked-render": "error",
      "react/prop-types": "off",
      "react/react-in-jsx-scope": "off",

      "react/self-closing-comp": [
        "error",
        {
          html: true,
          component: true,
        },
      ],

      "react-hooks/set-state-in-effect": "off",
    },
  },
  {
    files: ["**/*.astro", "**/*.astro/*.{js,ts}"],
    extends: [astro.configs.recommended],
  },
  {
    files: ["**/*.astro"],
    languageOptions: {
      parserOptions: { parser: tseslint.parser },
    },
  },
]);

export default eslintConfig;
