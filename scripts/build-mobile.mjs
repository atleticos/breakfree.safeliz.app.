// Builds a static SPA into dist/ with a plain index.html for Capacitor/Xcode.
import { execSync } from "node:child_process";
import { cpSync, existsSync, rmSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Load .env so the backend URL/key are guaranteed to be baked into the bundle.
const fileEnv = {};
if (existsSync(".env")) {
  for (const line of readFileSync(".env", "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"\r]*)"?\s*$/);
    if (m) fileEnv[m[1]] = m[2];
  }
}
const env = { ...fileEnv, ...process.env, BUILD_TARGET: "mobile", VITE_BUILD_TARGET: "mobile" };
for (const key of ["VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY"]) {
  if (!env[key]) throw new Error(`Missing ${key}: add it to .env before building the mobile app`);
}

rmSync("dist", { recursive: true, force: true });
execSync(`"${process.execPath}" node_modules/vite/bin/vite.js build`, { stdio: "inherit", env });
const client = existsSync("dist/client") ? "dist/client" : "dist";
if (client !== "dist") {
  cpSync(client, "dist-tmp", { recursive: true });
  rmSync("dist", { recursive: true, force: true });
  cpSync("dist-tmp", "dist", { recursive: true });
  rmSync("dist-tmp", { recursive: true, force: true });
}
if (existsSync("dist/_shell.html")) cpSync("dist/_shell.html", "dist/index.html");
if (!existsSync("dist/index.html")) throw new Error("dist/index.html was not generated");
const html = readFileSync("dist/index.html", "utf8");
const entry = html.match(/<script type="module"[^>]*src="([^"]+)"/);
if (html.length < 500 || !html.includes('id="bf-boot"') || !entry) throw new Error("dist/index.html is empty or invalid");
if (!existsSync(join("dist", entry[1]))) throw new Error(`dist/index.html points to a missing script: ${entry[1]}`);

// Verify the backend URL is actually embedded in the JS bundle.
const files = [];
const walk = (d) => readdirSync(d, { withFileTypes: true }).forEach((e) => e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith(".js") && files.push(join(d, e.name)));
walk("dist");
if (!files.some((f) => readFileSync(f, "utf8").includes(env.VITE_SUPABASE_URL))) {
  throw new Error("Backend URL was not embedded in the mobile bundle");
}
console.log("Mobile SPA ready (backend URL embedded):", readdirSync("dist").join(", "));
