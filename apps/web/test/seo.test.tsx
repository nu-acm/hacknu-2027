import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { resetMocks } from "./mocks";
import { renderApp } from "./render-app";

vi.mock("@/lib/auth-client", () => import("./mocks").then((m) => m.authClientModule));
vi.mock("@/lib/api", () => import("./mocks").then((m) => m.apiModule));

beforeEach(resetMocks);

describe("search indexing", () => {
  it("leaves the home page indexable", async () => {
    renderApp("/");
    await screen.findByRole("heading", { level: 1 });
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
  });
});
