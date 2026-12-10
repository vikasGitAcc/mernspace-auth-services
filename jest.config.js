import { createDefaultEsmPreset } from "ts-jest";

const tsJestTransformCfg = createDefaultEsmPreset({
    tsconfig: "tsconfig.jest.json",
}).transform;

export default {
    testEnvironment: "node",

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
