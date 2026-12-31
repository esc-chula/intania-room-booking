import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "bun:test";
import type { ApiRole } from "@/domain/auth";
import "@/test/next-navigation";
import { HomeView } from "./home-view";

function renderHome(role: ApiRole = "USER_A") {
  const user = {
    id: "u1",
    email: "test@example.com",
    firstName: "Test",
    lastName: "Person",
    role,
  };
  render(
    <QueryClientProvider client={new QueryClient()}>
      <HomeView
        user={user}
        bell={<button type="button">Test bell</button>}
        recentRequests={<p>Test requests</p>}
      />
    </QueryClientProvider>,
  );
}

const services = () => within(screen.getByRole("list", { name: "บริการ" }));

describe("HomeView by role", () => {
  it("gives User A one service and the faculty header", () => {
    renderHome("USER_A");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "หน้าหลัก",
    );
    expect(
      screen.getByText("ระบบจองห้อง • คณะวิศวกรรมศาสตร์"),
    ).toBeInTheDocument();
    expect(services().getAllByRole("listitem")).toHaveLength(1);
    expect(
      services().getByRole("link", { name: "สร้างคำขอ สถานที่" }),
    ).toHaveAttribute("href", "/requests/new");
    expect(services().queryByRole("button")).not.toBeInTheDocument();
  });

  it.each(["USER_B", "ADMIN"] as const)(
    "gives %s five services, and only the room one opens",
    (role) => {
      renderHome(role);
      expect(
        screen.getByText("บริการฝ่ายสถานที่ • กวศ. 69"),
      ).toBeInTheDocument();
      expect(
        services()
          .getAllByRole("heading")
          .map((heading) => heading.textContent),
      ).toEqual([
        "สถานที่",
        "ยืมอุปกรณ์",
        "ลานจอดรถ",
        "เปลี่ยนเส้นทางการจราจร",
        "ติดต่อเรื่องอื่น ๆ",
      ]);
      expect(services().getAllByRole("link")).toHaveLength(1);
      const buttons = services().getAllByRole("button");
      expect(buttons).toHaveLength(4);
      buttons.forEach((button) => expect(button).toBeDisabled());
    },
  );
});

it("shows the bell and the recent requests it is given", () => {
  renderHome();
  expect(
    within(screen.getByRole("banner")).getByRole("button", {
      name: "Test bell",
    }),
  ).toBeInTheDocument();
  expect(screen.getByText("Test requests")).toBeInTheDocument();
});

describe("Room search", () => {
  it("is layout only: every control is disabled", () => {
    renderHome();
    const search = within(
      screen.getByRole("region", { name: "ค้นหาห้องว่าง" }),
    );
    const fields = search.getAllByRole("textbox");
    expect(fields).toHaveLength(6);
    fields.forEach((field) => expect(field).toBeDisabled());
    expect(search.getByRole("button")).toBeDisabled();
  });
});
