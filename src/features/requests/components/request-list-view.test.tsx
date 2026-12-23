import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it, mock } from "bun:test";
import { DEFAULT_REQUEST_QUERY, queryRequests } from "../lib/requests";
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
  it("shows each request with its type, places, status and link", async () => {
    const table = await renderList();
    const link = within(table).getByRole("link", { name: /0133/ });
    expect(link).toHaveAttribute("href", "/requests/0133");

    const rows = within(link.closest("tbody")!);
    expect(rows.getByText("รูปแบบอื่น")).toBeInTheDocument();
    expect(rows.getByText("ENG100 Large Meeting Room")).toBeInTheDocument();
    expect(rows.getByText("รอดำเนินการ")).toBeInTheDocument();
  });

  it("shows a rejected request as ยกเลิก in the table and the cards", async () => {
    const table = await renderList();
    const row = within(table).getByRole("link", { name: /0132/ });
    expect(
      within(row.closest("tbody")!).getByText("ยกเลิก"),
    ).toBeInTheDocument();

    const card = screen.getByRole("link", { name: "ซ้อมนำเสนอโครงงาน" });
    expect(within(card.closest("li")!).getByText("ยกเลิก")).toBeInTheDocument();
    expect(screen.queryByText("ไม่อนุมัติ")).not.toBeInTheDocument();
  });

  it("filters by status chip and keeps the counts", async () => {
    await renderList();
    fireEvent.click(screen.getByRole("button", { name: "ยกเลิก (4)" }));
    await waitFor(() =>
      expect(tableIds()).toEqual(["0134", "0132", "0128", "0126"]),
    );
    expect(
      screen.getByRole("button", { name: "อนุมัติแล้ว (6)" }),
    ).toBeInTheDocument();
  });

  it("goes back to page 1 when a filter changes", async () => {
    await renderList();
    fireEvent.click(screen.getByRole("button", { name: "หน้า 2" }));
    await waitFor(() => expect(tableIds()).toEqual(["0126", "0125"]));

    fireEvent.change(screen.getByLabelText("ประเภทคำขอ"), {
      target: { value: "multi-day" },
    });
    await waitFor(() => expect(tableIds()).toEqual(["0135", "0131"]));
    expect(screen.getByRole("button", { name: "หน้า 1" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("opens a request once from any cell or from its ID link", async () => {
    const table = await renderList();
    const link = within(table).getByRole("link", { name: /0133/ });
    // Stops next/link from navigating: there is no router in the test.
    const onClick = mock((event: Event) => event.preventDefault());
    link.addEventListener("click", onClick);

    fireEvent.click(within(table).getByText("ENG100 Large Meeting Room"));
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
