import { DeleteGuard } from '@/components/ces/delete-guard';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { CESProvider } from "@/components/ces/provider";
import { Shell } from "@/components/ces/shell";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  useEffect(() => { document.documentElement.classList.add("bf-ready"); }, []);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Página no encontrada</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Esta sección no existe o se ha movido. Vuelve al inicio para seguir con tu programa.
        </p>
        <div className="mt-6">
          <Link
            to="/cliente"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    document.documentElement.classList.add("bf-ready");
    if (reloadForStaleChunk(error instanceof Error ? error.message : String(error))) return;
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          No pudimos cargar esta pantalla
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Revisa tu conexión e inténtalo de nuevo, o vuelve al inicio.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Reintentar
          </button>
          <a
            href="/"
            onClick={(e) => { e.preventDefault(); try { Object.keys(localStorage).filter(k => k.startsWith('sb-')).forEach(k => localStorage.removeItem(k)); } catch {} window.location.href = '/'; }}
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Volver al inicio
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "BreakFree" },
      { title: "BreakFree Safeliz" },
      { name: "description", content: "Entrenamiento, hábitos y salud. Tu mejor versión, cada día." },
      { name: "theme-color", content: "#1fa9b8" },
      { property: "og:title", content: "BreakFree Safeliz" },
      { property: "og:description", content: "Entrenamiento, hábitos y salud. Tu mejor versión, cada día." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },

    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;650;700&family=Manrope:wght@400;500;600;650;700;750;800&family=Noto+Emoji:wght@400;500;600;700&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

const BOOT_CSS = `#bf-boot{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#075182;color:#fff;font-family:system-ui,sans-serif;transition:opacity .25s}#bf-boot img{border-radius:24px}.bf-boot-spinner{width:28px;height:28px;border:3px solid rgba(255,255,255,.3);border-top-color:#f3a93c;border-radius:50%;animation:bfspin .8s linear infinite}@keyframes bfspin{to{transform:rotate(360deg)}}.bf-boot-msg{margin:0;opacity:.85}.bf-boot-fail{display:none;text-align:center}.bf-boot-fail button{margin-top:10px;border:0;border-radius:999px;padding:10px 22px;background:#fff;color:#075182;font-weight:700}#bf-boot.slow .bf-boot-fail{display:block}#bf-boot.slow .bf-boot-msg{display:none}html.bf-ready #bf-boot{opacity:0;visibility:hidden;pointer-events:none;transition:opacity .25s,visibility 0s .25s}`;
const BOOT_JS = `(function(){var b=document.getElementById('bf-boot');if(!b)return;b.querySelector('[data-bf-retry]').addEventListener('click',function(){location.reload()});setTimeout(function(){if(!document.documentElement.classList.contains('bf-ready'))b.classList.add('slow')},12000);window.addEventListener('error',function(){setTimeout(function(){if(!document.documentElement.classList.contains('bf-ready'))b.classList.add('slow')},1500)})})();`;

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <head>
        <HeadContent />
      </head>
      <body>
        <div id="bf-boot" aria-live="polite" suppressHydrationWarning>
          <img src="/icon-192.png" alt="BreakFree Safeliz" width="96" height="96" />
          <span className="bf-boot-spinner" aria-hidden="true" />
          <p className="bf-boot-msg">Cargando…</p>
          <div className="bf-boot-fail"><p>La app está tardando más de lo normal.</p><button type="button" data-bf-retry>Reintentar</button></div>
        </div>
        <style dangerouslySetInnerHTML={{ __html: BOOT_CSS }} />
        <script dangerouslySetInnerHTML={{ __html: BOOT_JS }} />
        {children}
        <Scripts />
      </body>
    </html>
  );
}

const STALE_CHUNK = /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|reading 'component'/i;
export function reloadForStaleChunk(message: string) {
  if (typeof window === "undefined" || !STALE_CHUNK.test(message)) return false;
  const key = "ces-chunk-reload";
  const last = Number(sessionStorage.getItem(key) || 0);
  if (Date.now() - last < 30000) return false;
  sessionStorage.setItem(key, String(Date.now()));
  window.location.reload();
  return true;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  useEffect(() => {
    document.documentElement.classList.add("bf-ready");
  }, []);
  useEffect(() => {
    const onPreload = (e: Event) => { e.preventDefault(); reloadForStaleChunk("Failed to fetch dynamically imported module"); };
    const onRejection = (e: PromiseRejectionEvent) => { reloadForStaleChunk(String(e.reason?.message ?? e.reason)); };
    window.addEventListener("vite:preloadError", onPreload);
    window.addEventListener("unhandledrejection", onRejection);
    return () => { window.removeEventListener("vite:preloadError", onPreload); window.removeEventListener("unhandledrejection", onRejection); };
  }, []);


  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <CESProvider><Shell><Outlet /><DeleteGuard /></Shell></CESProvider>
    </QueryClientProvider>
  );
}
