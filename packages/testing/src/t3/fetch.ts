import type { IHttpRequest, TFetch } from "@repo/t3-client";

export interface IFakeResponse {
  status: number;
  body?: unknown;
}

export type TFakeRoute = (request: IHttpRequest, url: string) => IFakeResponse;

export interface IFakeFetch {
  fetch: TFetch;
  route: (method: IHttpRequest["method"], path: string, handler: TFakeRoute) => void;
  calls: { method: string; url: string; request: IHttpRequest }[];
  unrouted: string[];
}

const ORIGIN = /^[a-z]+:\/\/[^/]+/iu;

// Routes match on method and path; anything unrouted throws.
export function createFakeFetch(): IFakeFetch {
  const routes = new Map<string, TFakeRoute>();
  const calls: IFakeFetch["calls"] = [];
  const unrouted: string[] = [];

  const fetch: TFetch = (url, request) => {
    calls.push({ method: request.method, url, request });

    const path = url.replace(ORIGIN, "").split("?")[0] ?? "";
    const handler = routes.get(`${request.method} ${path}`);

    if (!handler) {
      unrouted.push(`${request.method} ${path}`);

      throw new Error(`Fake fetch has no route for ${request.method} ${path}`);
    }

    const response = handler(request, url);

    return Promise.resolve({ status: response.status, json: () => Promise.resolve(response.body) });
  };

  return {
    fetch,
    route: (method, path, handler) => routes.set(`${method} ${path}`, handler),
    calls,
    unrouted,
  };
}
