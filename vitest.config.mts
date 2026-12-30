import nextEnv from "@next/env";
import { defineConfig } from "vitest/config";

nextEnv.loadEnvConfig(process.cwd());

export default defineConfig({
  resolve: { alias: { "@": `${import.meta.dirname}/src` } },
  test: {
    globalSetup: "./tests/prepare-database.ts",
    // The code under test reads DATABASE_URL, so point that at the test database.
    env: { DATABASE_URL: process.env.TEST_DATABASE_URL ?? "" },
    // Test files share one database, so they run one after another.
    fileParallelism: false,
  },
});
