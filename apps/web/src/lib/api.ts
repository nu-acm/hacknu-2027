import type { AppType } from "@hacknu-2027/api";
import { hc } from "hono/client";

export const client = hc<AppType>("/");
export const api = client.api;
