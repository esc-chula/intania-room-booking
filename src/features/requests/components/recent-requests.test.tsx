import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, spyOn } from "bun:test";
import * as requestsApi from "../lib/requests-api";
import { RecentRequests } from "./recent-requests";

const restore: (() => void)[] = [];
afterEach(() => {
  restore.splice(0).forEach((undo) => undo());
  requestsApi.resetRequests();
});

function mockFetch(answer: typeof requestsApi.fetchRequests) {
  const spy = spyOn(requestsApi, "fetchRequests").mockImplementation(answer);
  restore.push(() => spy.mockRestore());
}

function renderRecent() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <RecentRequests />
    </QueryClientProvider>,
  );
}

describe("Recent requests", () => {
  const recentIds = async () =>
    within(await screen.findByRole("table"))
      .getAllByRole("link")
      .map((link) => link.textContent);

  it("shows the three newest requests and links to the full list", async () => {
    renderRecent();
    expect(await recentIds()).toEqual(["20", "16", "18"]);
    expect(
      screen.getByRole("link", { name: "ดูประวัติคำขอทั้งหมด" }),
    ).toHaveAttribute("href", "/requests");
  });

  it("shows a cancelled request as cancelled", async () => {
    await requestsApi.cancelRequest("16");
    renderRecent();
    const table = within(await screen.findByRole("table"));
    const row = table.getByRole("link", { name: /ดูคำขอ 16 / }).closest("tr")!;
    expect(within(row).getByText("ยกเลิก")).toBeInTheDocument();
  });

  it("shows loading", () => {
    mockFetch(() => new Promise(() => undefined));
    renderRecent();
    expect(screen.getByRole("status")).toHaveTextContent("กำลังโหลด...");
  });

  it("says when there are no requests", async () => {
    const empty = await requestsApi.fetchRequests({
      search: "no such request",
      statuses: [],
      month: "",
      type: "",
      sort: "newest",
      page: 1,
    });
    mockFetch(async () => empty);
    renderRecent();
    expect(await screen.findByText("คุณยังไม่มีคำขอ")).toBeInTheDocument();
  });

  it("shows a failure and loads again on retry", async () => {
    const log = spyOn(console, "error").mockImplementation(() => undefined);
    restore.push(() => log.mockRestore());
    mockFetch(() => Promise.reject(new Error("Offline")));
    renderRecent();
    expect(await screen.findByRole("alert")).toHaveTextContent("Offline");

    restore.splice(1).forEach((undo) => undo());
    fireEvent.click(screen.getByRole("button", { name: "ลองอีกครั้ง" }));
    expect(await recentIds()).toEqual(["20", "16", "18"]);
  });
});
