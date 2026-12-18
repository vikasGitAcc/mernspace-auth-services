// @ts-check

import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig([
    globalIgnores([
        "dist/**",
        "coverage/**",
        "node_modules/**",
        ".github/**",
        "test/**/*.ts",
        "test/**/*.spec.ts",
        ".js",
    ]),

    {
        files: ["src/**/*.ts"],

        extends: [
            js.configs.recommended,
            tseslint.configs.recommendedTypeChecked,
        ],

        languageOptions: {
            parserOptions: {
                projectService: true,
            },
        },

        rules: {
            "no-console": "error",
            "dot-notation": "error",
            "@typescript-eslint/no-explicit-any": "off",
        },
    },
]);
