import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it, mock } from "bun:test";
import { toBookingRequest } from "../lib/map-request";
import { DEFAULT_REQUEST_QUERY, queryRequests } from "../lib/requests";
import { SAMPLE_REQUESTS } from "../lib/sample-requests";
import { RequestListView, RequestResults } from "./request-list-view";

async function renderList() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RequestListView />
    </QueryClientProvider>,
  );
  return screen.findByRole("table");
}

// The cards and the table are both in the DOM, and CSS shows one of them.
const tableIds = () =>
  within(screen.getByRole("table"))
    .getAllByRole("link")
    .map((link) => link.textContent);

const noop = () => undefined;

describe("RequestListView", () => {
  it("shows each request with its type, place, dates, status and link", async () => {
    const table = await renderList();
    const link = within(table).getByRole("link", {
      name: "ดูคำขอ 17 ENG 100/โถงชั้น 12",
    });
    expect(link).toHaveAttribute("href", "/requests/17");

    const rows = within(link.closest("tbody")!);
    expect(rows.getByText("ประจำสัปดาห์")).toBeInTheDocument();
    expect(rows.getByText("ENG 100/โถงชั้น 12")).toBeInTheDocument();
    expect(rows.getByText("1/8/2026 - 31/8/2026")).toBeInTheDocument();
    expect(rows.getByText("TUE, THU")).toBeInTheDocument();
    expect(rows.getByText("16:00 - 20:00")).toBeInTheDocument();
    expect(rows.getByText("ยกเลิก")).toBeInTheDocument();
  });

  it("heads each card with the place, under the request ID", async () => {
    await renderList();
    const heading = screen.getByRole("heading", { name: /ดูคำขอ 18 / });
    expect(heading).toHaveTextContent("ลานเกียร์");
    const card = within(heading.closest("li")!);
    expect(card.getByText("รหัสคำขอ 18")).toBeInTheDocument();
    expect(card.getByRole("link")).toHaveAccessibleName("ดูคำขอ 18 ลานเกียร์");
    // The heading already names the place.
    expect(card.queryByText("สถานที่")).not.toBeInTheDocument();
  });

  it("finds a request by its project name but never shows it or the requester", async () => {
    await renderList();
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "lunch concert" },
    });
    await waitFor(() => expect(tableIds()).toEqual(["18"]));
    expect(screen.queryByText(/Lunch Concert/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Test User/)).not.toBeInTheDocument();
  });

  it("lists a request without dates, and skips it in the month filter", async () => {
    await renderList();
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "volunteer fair" },
    });
    await waitFor(() => expect(tableIds()).toEqual(["9"]));
    expect(
      within(screen.getByRole("table")).getByText("-"),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("เดือนที่ใช้งาน"), {
      target: { value: "2026-07" },
    });
    await screen.findByText("ไม่พบคำขอที่ตรงกับตัวกรอง");
  });

  it("filters by status chip and keeps the counts", async () => {
    await renderList();
    fireEvent.click(screen.getByRole("button", { name: "ยกเลิก (7)" }));
    await waitFor(() =>
      expect(tableIds()).toEqual(["17", "15", "19", "14", "7", "4", "10"]),
    );
    expect(
      screen.getByRole("button", { name: "อนุมัติแล้ว (9)" }),
    ).toBeInTheDocument();
  });

  it("goes back to page 1 when a filter changes", async () => {
    await renderList();
    fireEvent.click(screen.getByRole("button", { name: "หน้า 2" }));
    await waitFor(() => expect(tableIds()[0]).toBe("9"));

    fireEvent.change(screen.getByLabelText("ประเภทคำขอ"), {
      target: { value: "weekly" },
    });
    await waitFor(() => expect(tableIds()).toEqual(["17", "14", "12"]));
    expect(screen.getByRole("button", { name: "หน้า 1" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("opens a request once from any cell or from its ID link", async () => {
    const table = await renderList();
    const link = within(table).getByRole("link", { name: /ดูคำขอ 18 / });
    // Stops next/link from navigating: there is no router in the test.
    const onClick = mock((event: Event) => event.preventDefault());
    link.addEventListener("click", onClick);

    fireEvent.click(within(table).getByText("ลานเกียร์"));
    expect(onClick).toHaveBeenCalledTimes(1);
    fireEvent.click(link);
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("does nothing on a disabled page button", async () => {
    await renderList();
    const previous = screen.getByRole("button", { name: "หน้าก่อนหน้า" });
    expect(previous).toBeDisabled();
    fireEvent.click(previous);
    expect(tableIds()).toHaveLength(10);
  });

  it("offers to clear the filters when nothing matches", async () => {
    await renderList();
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "no such request" },
    });
    await screen.findByText("ไม่พบคำขอที่ตรงกับตัวกรอง");
    fireEvent.click(screen.getByRole("button", { name: "ล้างตัวกรองทั้งหมด" }));
    await waitFor(() => expect(tableIds()).toHaveLength(10));
  });
});

describe("RequestResults", () => {
  const props = {
    query: DEFAULT_REQUEST_QUERY,
    error: null,
    onRetry: noop,
    onPageChange: noop,
    onClearFilters: noop,
  };

  it("shows a loading message before the first answer", () => {
    render(<RequestResults {...props} />);
    expect(screen.getByText("กำลังโหลด...")).toBeInTheDocument();
  });

  it("tells a person without requests that they have none", () => {
    render(
      <RequestResults
        {...props}
        data={queryRequests([], DEFAULT_REQUEST_QUERY)}
      />,
    );
    expect(screen.getByText("คุณยังไม่มีคำขอ")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows a rejected request as ยกเลิก in the table and the cards", () => {
    const rejected = toBookingRequest({
      ...SAMPLE_REQUESTS[0]!,
      status: "rejected",
    });
    render(
      <RequestResults
        {...props}
        data={queryRequests([rejected], DEFAULT_REQUEST_QUERY)}
      />,
    );
    expect(screen.getAllByText("ยกเลิก")).toHaveLength(2);
    expect(screen.queryByText("ไม่อนุมัติ")).not.toBeInTheDocument();
  });

  it("shows a failure and lets the person retry", () => {
    const onRetry = mock(noop);
    render(
      <RequestResults
        {...props}
        error={new Error("offline")}
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("offline");
    fireEvent.click(screen.getByRole("button", { name: "ลองอีกครั้ง" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
