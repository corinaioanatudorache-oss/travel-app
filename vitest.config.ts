import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    coverage: {
      reporter: ["text"],
      include: [
        "src/lib/admin-api.ts",
        "src/lib/i18n.ts",
        "src/lib/image-validation.ts",
        "src/lib/markdown.ts",
        "src/lib/post-validation.ts",
      ],
      thresholds: {
        branches: 100,
        functions: 100,
        lines: 100,
        statements: 100,
      },
    },
  },
});
