import { QueryClient } from "@tanstack/react-query";
import { createElement } from "react";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";
import { installMobileNetwork } from "./lib/mobile-network";

installMobileNetwork();

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    defaultPendingMs: 300,
    defaultPendingComponent: () =>
      createElement("div", { className: "flex min-h-[60vh] items-center justify-center", role: "status", "aria-label": "Cargando" },
        createElement("div", { className: "h-10 w-10 animate-spin rounded-full border-4 border-muted border-t-primary" })),
  });

  return router;
};
