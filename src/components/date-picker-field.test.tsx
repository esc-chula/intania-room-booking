import { describe, expect, it, mock } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { DatePickerField } from "./date-picker-field";

describe("DatePickerField", () => {
  it("picks a day and blocks the ones before min", () => {
    const onChange = mock();
    render(
      <DatePickerField
        label="วันที่ใช้งาน"
        value="2026-10-26"
        min="2026-10-24"
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByLabelText("วันที่ใช้งาน"));

    const blocked = screen.getByRole("button", { name: "23 ตุลาคม 2569" });
    expect((blocked as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "28 ตุลาคม 2569" }));
    expect(onChange).toHaveBeenCalledWith("2026-10-28");
  });
});
