import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, spyOn } from "bun:test";
import { toBookingRequest } from "../lib/map-request";
import * as requestsApi from "../lib/requests-api";
import { SAMPLE_REQUESTS } from "../lib/sample-requests";
import { RequestDetailView } from "./request-detail-view";
import { RequestListView } from "./request-list-view";

let restore: (() => void)[] = [];

beforeEach(requestsApi.resetRequests);
afterEach(() => {
  restore.forEach((undo) => undo());
  restore = [];
});

/** Makes the next loads or cancellations of the sample API behave differently. */
function fake<K extends "fetchRequest" | "cancelRequest">(
  name: K,
  implementation: (typeof requestsApi)[K],
) {
  const spy = spyOn(requestsApi, name).mockImplementation(
    implementation as never,
  );
  restore.push(() => spy.mockRestore());
  return spy;
}

function silenceConsole() {
  const spy = spyOn(console, "error").mockImplementation(() => undefined);
  restore.push(() => spy.mockRestore());
}

const newClient = () =>
  new QueryClient({ defaultOptions: { queries: { retry: false } } });

const renderRequest = (requestId: string, client = newClient()) =>
  render(
    <QueryClientProvider client={client}>
      <RequestDetailView requestId={requestId} />
    </QueryClientProvider>,
  );

const cancelButton = () => screen.queryByRole("button", { name: "ยกเลิกคำขอ" });

async function openDialog() {
  fireEvent.click(await screen.findByRole("button", { name: "ยกเลิกคำขอ" }));
  return within(await screen.findByRole("alertdialog"));
}

// Counts dialogs instead of expecting null: when an assertion on an element fails,
// Bun 1.3.5 prints the whole React tree, which hangs the test.
const dialogClosed = () =>
  waitFor(() => expect(screen.queryAllByRole("alertdialog")).toHaveLength(0));

const steps = () =>
  within(screen.getByRole("list"))
    .getAllByRole("listitem")
    .map((step) => step.textContent);

describe("RequestDetailView", () => {
  it("shows a pending request with its fields, steps and notice", async () => {
    renderRequest("3");
    await screen.findByText("เจ้าหน้าที่กำลังตรวจสอบคำขอของคุณ");
    expect(
      screen.getByText("Robotics Demo • ส่งคำขอเมื่อ 2026-06-25 เวลา 10:03 น."),
    ).toBeInTheDocument();
    expect(screen.getByText("รอดำเนินการ")).toBeInTheDocument();
    expect(steps()).toEqual([
      "ส่งคำขอแล้ว2026-06-25 • 10:03 น.",
      "อยู่ระหว่างพิจารณารอเจ้าหน้าที่ตรวจสอบ",
      "แจ้งผลการพิจารณายังไม่ดำเนินการ",
    ]);
    expect(screen.getByText("ENG 100/ลานเกียร์เย็น")).toBeInTheDocument();
    expect(screen.getByText("22/7/2026")).toBeInTheDocument();
    expect(screen.getByText("16:00 - 20:00")).toBeInTheDocument();
    expect(screen.getByText("6000000321")).toBeInTheDocument();
    expect(
      screen.getByText("คำขอนี้ยังไม่อนุมัติให้ใช้ห้อง"),
    ).toBeInTheDocument();
  });

  it("shows an approved weekly request, which can still be cancelled", async () => {
    renderRequest("12");
    await screen.findByText("คำขอได้รับอนุมัติ");
    expect(screen.getByText("WED")).toBeInTheDocument();
    expect(steps()[2]).toBe("อนุมัติแล้ว2026-06-13 • 14:12 น.");
    expect(cancelButton()).toBeInTheDocument();
    expect(
      screen.queryByText("คำขอนี้ยังไม่อนุมัติให้ใช้ห้อง"),
    ).not.toBeInTheDocument();
  });

  it.each(["cancelled", "rejected"] as const)(
    "shows a %s request as ยกเลิก and offers other rooms",
    async (status) => {
      const request = toBookingRequest({ ...SAMPLE_REQUESTS[3]!, status });
      fake("fetchRequest", async () => request);
      renderRequest("4");
      await screen.findByText("คำขอถูกยกเลิก");
      // The badge and the last step.
      expect(screen.getAllByText("ยกเลิก")).toHaveLength(2);
      expect(steps()).toHaveLength(2);
      expect(screen.queryByText(/ไม่อนุมัติ|ไม่ได้รับอนุมัติ/)).toBeNull();
      expect(cancelButton()).toBeNull();
      expect(
        screen.getByRole("link", { name: "ค้นหาห้องว่าง" }),
      ).toHaveAttribute("href", "/availability");
    },
  );

  it("shows - for empty dates and — for fields without a value", async () => {
    renderRequest("9");
    const field = async (label: string) =>
      (await screen.findByText(label)).nextElementSibling?.textContent;
    expect(await field("วันที่ใช้งาน")).toBe("-");
    expect(await field("รายละเอียดอื่น ๆ")).toBe("—");
  });

  it("shows a loading message, then says when there is no such request", async () => {
    renderRequest("999");
    expect(screen.getByText("กำลังโหลด...")).toBeInTheDocument();
    await screen.findByText("ไม่พบคำขอนี้");
    expect(
      screen.getByRole("link", { name: "กลับสู่ประวัติคำขอ" }),
    ).toHaveAttribute("href", "/requests");
  });

  it("shows a failed load and loads again on retry", async () => {
    silenceConsole();
    const spy = fake("fetchRequest", () =>
      Promise.reject(new Error("offline")),
    );
    renderRequest("3");
    expect(await screen.findByRole("alert")).toHaveTextContent("offline");
    spy.mockRestore();
    fireEvent.click(screen.getByRole("button", { name: "ลองอีกครั้ง" }));
    await screen.findByText("เจ้าหน้าที่กำลังตรวจสอบคำขอของคุณ");
  });
});

describe("cancelling", () => {
  it("changes nothing when the person goes back", async () => {
    const spy = spyOn(requestsApi, "cancelRequest");
    restore.push(() => spy.mockRestore());
    renderRequest("3");
    const dialog = await openDialog();
    fireEvent.click(dialog.getByRole("button", { name: "กลับ" }));
    await dialogClosed();
    expect(spy).not.toHaveBeenCalled();
    expect(cancelButton()).toBeInTheDocument();
  });

  it("cancels after confirmation, moves the focus and updates the list", async () => {
    const client = newClient();
    const list = (
      <QueryClientProvider client={client}>
        <RequestListView />
      </QueryClientProvider>
    );
    const first = render(list);
    await screen.findByRole("button", { name: "ยกเลิก (7)" });
    first.unmount();

    const detail = renderRequest("3", client);
    const dialog = await openDialog();
    fireEvent.click(dialog.getByRole("button", { name: "ยกเลิกคำขอ" }));
    const heading = await screen.findByText("คำขอถูกยกเลิก");
    await dialogClosed();
    await waitFor(() => expect(heading).toHaveFocus());
    expect(cancelButton()).toBeNull();
    detail.unmount();

    render(list);
    await screen.findByRole("button", { name: "ยกเลิก (8)" });
    expect(
      screen.getByRole("button", { name: "รอดำเนินการ (3)" }),
    ).toBeInTheDocument();
  });

  it("cannot be sent twice while it runs", async () => {
    let finish = () => undefined as void;
    const spy = fake(
      "cancelRequest",
      () => new Promise<void>((resolve) => (finish = resolve)),
    );
    renderRequest("3");
    const dialog = await openDialog();
    fireEvent.click(dialog.getByRole("button", { name: "ยกเลิกคำขอ" }));
    const running = await dialog.findByRole("button", {
      name: "กำลังยกเลิก...",
    });
    expect(running).toBeDisabled();
    expect(dialog.getByRole("button", { name: "กลับ" })).toBeDisabled();
    fireEvent.click(running);
    expect(spy).toHaveBeenCalledTimes(1);
    finish();
    await dialogClosed();
  });

  it("keeps the dialog open and the request unchanged on a failure", async () => {
    silenceConsole();
    fake("cancelRequest", () => Promise.reject(new Error("offline")));
    renderRequest("3");
    const dialog = await openDialog();
    fireEvent.click(dialog.getByRole("button", { name: "ยกเลิกคำขอ" }));
    expect(await dialog.findByRole("alert")).toHaveTextContent("offline");
    expect(dialog.getByRole("button", { name: "ยกเลิกคำขอ" })).toBeEnabled();
    expect(
      screen.getByText("เจ้าหน้าที่กำลังตรวจสอบคำขอของคุณ"),
    ).toBeInTheDocument();
  });
});
