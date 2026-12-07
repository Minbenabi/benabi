// Runs the local Firebase CLI with a usable Java 21 environment.
// Usage: node scripts/firebase-local.mjs <firebase args...>
//
// Windows: the emulators' JVM opens a Unix-domain loopback socket in %TEMP%; long or
// 8.3-style temp paths make it fail ("Unable to establish loopback connection").
// We point that socket directory at a short path and pick up a Microsoft JDK 21
// install if JAVA_HOME is not set.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";

const env = { ...process.env };

if (process.platform === "win32") {
  if (!env.JAVA_HOME) {
    const base = "C:\\Program Files\\Microsoft";
    const jdk = existsSync(base) && readdirSync(base).filter((d) => d.startsWith("jdk-21")).sort().pop();
    if (jdk) env.JAVA_HOME = join(base, jdk);
  }
  if (env.JAVA_HOME) env.PATH = `${join(env.JAVA_HOME, "bin")};${env.PATH ?? env.Path ?? ""}`;
  const sockDir = "C:\\Users\\Public\\benabi-jvm";
  mkdirSync(sockDir, { recursive: true });
  env.JAVA_TOOL_OPTIONS = `${env.JAVA_TOOL_OPTIONS ?? ""} -Djdk.net.unixdomain.tmpdir=${sockDir}`.trim();
}

// shell:true (needed for npx on Windows) re-splits arguments, so quote those with spaces.
const args = process.argv.slice(2).map((a) => (/\s/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a));
const child = spawn("npx", ["firebase", ...args], { env, stdio: "inherit", shell: true });
child.on("exit", (code) => process.exit(code ?? 1));
