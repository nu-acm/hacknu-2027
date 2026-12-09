import { defineConfig } from "vite-plus";

// Vendored agent skills, generated files, and the deployed Apps Script copy stay untouched.
const ignorePatterns = [
  ".claude/**",
  "**/worker-configuration.d.ts",
  "**/routeTree.gen.ts",
  "**/drizzle/meta/**",
  "gas/Code.gs",
];

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {
    ignorePatterns,
    sortTailwindcss: { stylesheet: "./apps/web/src/index.css" },
  },
  lint: {
    ignorePatterns,
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
  },
  test: {
    projects: ["apps/*", "packages/*"],
  },
  run: {
    cache: true,
    // Root aliases so `vp run <task>` works from the repo root. The api package owns the real
    // tasks (and their caching); forwarding tasks are never cached themselves.
    tasks: Object.fromEntries(
      [
        "cf-typegen",
        "db:auth-schema",
        "db:generate",
        "db:migrate:local",
        "db:migrate:remote",
        "deploy",
      ].map((task) => [task, { command: `vp run @hacknu-2027/api#${task}`, cache: false }]),
    ),
  },
});
