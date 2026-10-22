import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_" },
      ],
    },
  },
  {
    files: ["apps/mobile/**/*.tsx", "apps/mobile/metro.config.js"],
    rules: {
      "@typescript-eslint/no-require-imports": "off",
      "jsx-a11y/alt-text": "off",
    },
  },
  globalIgnores([
    ".next/**",
    "next-env.d.ts",
    "apps/mobile/node_modules/**",
    "apps/mobile/.expo/**",
    "apps/mobile/dist/**",
    "apps/mobile/ios/**",
    "apps/mobile/android/**",
  ]),
]);
