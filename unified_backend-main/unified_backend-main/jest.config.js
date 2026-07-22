
require('dotenv').config();

/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
    moduleNameMapper: {
        "^(\\.{1,2}/.*)\\.js$": "$1",
        "^(\\.{1,2}/.*)\\.ts$": "$1",
    },
    transform: {
        // '^.+\\.[tj]sx?$' to process js/ts with `ts-jest`
        // '^.+\\.m?[tj]sx?$' to process js/ts/mjs/mts with `ts-jest`
        '^.+\\.tsx?$': ['ts-jest', {
            useESM: true,
            isolatedModules: true // faster, skips type check during test
        }],
    },
    globalTeardown: './jest.teardown.ts',
    // If we have issues with .ts extensions in imports in source code (which we do: import ... from "./foo.ts")

};
