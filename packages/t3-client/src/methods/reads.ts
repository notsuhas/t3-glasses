import { RPC } from "../protocol/constants.ts";
import { serverConfig, type TServerConfig } from "../schemas/config.ts";
import { unwrap } from "../schemas/failure.ts";
import { searchResult, type TSearchMatch } from "../schemas/results.ts";
import type { IRpcContext } from "./context.ts";

const QUERY_MIN = 2;

const QUERY_MAX = 200;

export interface ISearchThreads {
  query: string;
  limit?: number;
  projectIds?: string[];
}

export async function getConfig(context: IRpcContext): Promise<TServerConfig> {
  return unwrap(await context.call(RPC.getConfig, {}), serverConfig, RPC.getConfig);
}

// Message text only; T3 needs every token in a hit.
export async function searchThreads(
  context: IRpcContext,
  input: ISearchThreads,
): Promise<TSearchMatch[]> {
  const query = input.query.trim().slice(0, QUERY_MAX);

  if (query.length < QUERY_MIN) return [];

  const outcome = await context.call(RPC.searchThreads, { ...input, query });

  return unwrap(outcome, searchResult, RPC.searchThreads).matches;
}
