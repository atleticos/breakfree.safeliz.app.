// In the Capacitor build the app runs from capacitor://localhost (or https://localhost),
// so relative server calls would hit the device itself and fail with "Load failed".
// Route them to the published site, which allows these app origins via CORS.
export const MOBILE_API_ORIGIN =
  (import.meta.env['VITE_MOBILE_API_ORIGIN'] as string | undefined) || "https://breakfree.habitosatleticos.com";

const SERVER_PATHS = ["/_serverFn", "/api/"];

export function installMobileNetwork() {
  if (typeof window === "undefined" || import.meta.env['VITE_BUILD_TARGET'] !== "mobile") return;
  const w = window as Window & { __bfMobileNet?: boolean };
  if (w.__bfMobileNet) return;
  w.__bfMobileNet = true;
  const nativeFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const raw = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    let url: URL;
    try { url = new URL(raw, window.location.href); } catch { return nativeFetch(input, init); }
    const isLocal = url.origin === window.location.origin;
    if (isLocal && SERVER_PATHS.some((p) => url.pathname.startsWith(p))) {
      const target = MOBILE_API_ORIGIN + url.pathname + url.search;
      if (input instanceof Request) return nativeFetch(new Request(target, input), init);
      return nativeFetch(target, init);
    }
    return nativeFetch(input, init);
  };
}
