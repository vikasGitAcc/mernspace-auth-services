import { defineConfig } from "eslint/config";

export default defineConfig([
    // ...other config
    {
        // Note: there should be no other properties in this object
        ignores: [
            "dist",
            "node_modules",
            "*.spec.ts",
            "tests/",
            ".github",
            "*.js",
        ],
    },
]);
