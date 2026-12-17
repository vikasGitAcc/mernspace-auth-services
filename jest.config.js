import { createDefaultEsmPreset } from "ts-jest";

const tsJestTransformCfg = createDefaultEsmPreset({
    tsconfig: "tsconfig.test.json",
}).transform;

export default {
    testEnvironment: "node",
    testTimeout: 10000,
    collectCoverage: true,
    coverageProvider: "v8",
    collectCoverageFrom: [
        "src/**/*.ts",
        "!test/**",
        "!**/node_modules/**",
        "!src/migrations/**",
    ],

    extensionsToTreatAsEsm: [".ts"],

    transform: {
        ...tsJestTransformCfg,
    },
};
