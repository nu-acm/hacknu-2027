// Type-level guard: if the worker's binding types leak in as globals, the RPC output
// collapses to `any` here and this file stops compiling under `vp check`.
import type { InferResponseType } from "hono/client";

import type { api } from "./api";

type IsAny<T> = 0 extends 1 & T ? true : false;
type Expect<T extends true> = T;

type HealthOutput = InferResponseType<typeof api.health.$get>;
type MeOutput = InferResponseType<typeof api.me.$get, 200>;

export type ApiOutputsAreTyped = [
  Expect<IsAny<HealthOutput> extends false ? true : false>,
  Expect<IsAny<MeOutput> extends false ? true : false>,
  Expect<HealthOutput extends { ok: true } ? true : false>,
  Expect<MeOutput extends { user: { email: string } } ? true : false>,
];
