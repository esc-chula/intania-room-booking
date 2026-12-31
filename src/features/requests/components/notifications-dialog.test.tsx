import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it } from "bun:test";
import { NotificationsDialog } from "./notifications-dialog";

describe("Notifications", () => {
  const openDialog = async () => {
    const bell = screen.getByRole("button", { name: "การแจ้งเตือน" });
    bell.focus();
    fireEvent.click(bell);
    return {
      bell,
      dialog: within(await screen.findByRole("dialog")),
    };
  };

  it("lists the two sample items with links to their requests", async () => {
    render(<NotificationsDialog />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const { dialog } = await openDialog();
    expect(dialog.getByText("คำขอ 1 ได้รับอนุมัติ")).toBeInTheDocument();
    expect(dialog.getByText("อนุมัติแล้ว")).toBeInTheDocument();
    expect(
      dialog.getByText("ENG 100/ลานเกียร์เย็น • 16/7/2026"),
    ).toBeInTheDocument();
    expect(dialog.getByText("คำขอ 4 ถูกยกเลิก")).toBeInTheDocument();
    expect(dialog.getByText("ยกเลิก")).toBeInTheDocument();
    expect(dialog.queryByText(/ไม่อนุมัติ|ไม่ได้รับอนุมัติ/)).toBeNull();
    expect(
      dialog.getAllByRole("link").map((link) => link.getAttribute("href")),
    ).toEqual(["/requests/1", "/requests/4"]);
  });

  it("closes with the close button and returns the focus to the bell", async () => {
    render(<NotificationsDialog />);
    const { bell, dialog } = await openDialog();
    fireEvent.click(dialog.getByRole("button", { name: "ปิด" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(bell).toHaveFocus());
  });
});
