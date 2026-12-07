import { defineConfig } from "vitest/config";
// Security-rules tests — require the Firebase Emulator Suite (Java 21+). Run: npm run test:rules
export default defineConfig({ test: { include: ["tests/rules/**/*.test.ts"], environment: "node", testTimeout: 20000, fileParallelism: false } });
