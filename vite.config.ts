// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

import { VitePWA } from "vite-plugin-pwa";

const isMobile = process.env['BUILD_TARGET'] === "mobile";

export default defineConfig({
  // Mobile (Capacitor) build: static SPA without server rendering.
  ...(isMobile ? { nitro: false as const } : {}),
  vite: { plugins: [
    // Mobile app runs from capacitor://localhost, so hosted asset paths must point at the published site.
    ...(isMobile ? [{ name: "bf-mobile-asset-urls", enforce: "pre" as const, transform(code: string, id: string) { if (!code.includes("/__l5e/") && !code.includes("/_serverFn/")) return null; const o = process.env['VITE_MOBILE_API_ORIGIN'] || "https://breakfree.habitosatleticos.com"; return { code: code.replace(/(["'(`])\/__l5e\//g, `$1${o}/__l5e/`).replace(/(["'(`])\/_serverFn\//g, `$1${o}/_serverFn/`), map: null }; }, renderChunk(code: string) { if (!code.includes("/_serverFn/")) return null; const o = process.env['VITE_MOBILE_API_ORIGIN'] || "https://breakfree.habitosatleticos.com"; return { code: code.replace(/(["'(`])\/_serverFn\//g, `$1${o}/_serverFn/`), map: null }; } }] : []),
    VitePWA({ strategies: "generateSW", filename: "sw.js", injectRegister: null, registerType: "autoUpdate", devOptions: {enabled:false}, manifest:false, workbox: { globPatterns:["**/*.{js,css,png,jpg,webp,woff2}"],globIgnores:["server/**","**/server/**","**/*.mjs"],maximumFileSizeToCacheInBytes:5000000, navigateFallback: null, runtimeCaching:[{urlPattern:({request,url})=>request.mode==="navigate" && !url.pathname.startsWith("/~oauth") && !url.pathname.startsWith("/api") && !url.pathname.startsWith("/_server"),handler:"NetworkFirst",options:{cacheName:"ces-pages",networkTimeoutSeconds:4,expiration:{maxEntries:20,maxAgeSeconds:604800}}},{urlPattern:({url})=>url.origin===self.location.origin && /\/assets\/.*-[a-zA-Z0-9_-]{8,}\.(js|css|png|jpg|webp|woff2)$/.test(url.pathname),handler:"CacheFirst",options:{cacheName:"ces-assets",expiration:{maxEntries:100,maxAgeSeconds:2592000}}}] }})] },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    ...(isMobile ? { spa: { enabled: true } } : {}),
  },
});
