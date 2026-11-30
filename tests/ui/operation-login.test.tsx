import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AuditTrailPage from "@/app/operation/(protected)/audit-trail/page";
import OpportunitiesPage from "@/app/operation/(protected)/opportunities/page";
import OperationDemoLayout from "@/app/operation/demo/layout";
import OperationLoginPage from "@/app/operation/login/page";
import { OPERATION_DEMO_ACCESS_KEY, setOperationDemoAccess } from "@/features/operation/demo-access";
import { createDemoProfile } from "@/features/student/demo/model";
import { browserStudentDemoAdapter, STUDENT_DEMO_STORAGE_KEY } from "@/features/student/demo/storage";

const { push, replace } = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
vi.mock("next/navigation", async (importOriginal) => ({
  ...await importOriginal<typeof import("next/navigation")>(),
  usePathname: () => "/operation/demo/input",
  useRouter: () => ({ push, replace }),
}));

describe("Operation access", () => {
  beforeEach(() => {
    setOperationDemoAccess(false);
    window.localStorage.clear();
    push.mockClear();
    replace.mockClear();
  });

  it("shows the unavailable credentials interface without accepting or storing credentials", async () => {
    const user = userEvent.setup();
    render(<OperationLoginPage />);

    const username = screen.getByRole("textbox", { name: "Username atau email" });
    const password = screen.getByLabelText("Kata sandi", { selector: "input" });
    expect(username).toBeRequired();
    expect(password).toBeRequired();
    expect(password).toHaveAttribute("type", "password");
    expect(screen.getByRole("checkbox", { name: "Ingat saya" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Masuk" })).toBeDisabled();
    expect(screen.getByRole("link", { name: "Masuk sebagai Mahasiswa" })).toHaveAttribute("href", "/login");

    await user.type(username, "anggota@example.test");
    await user.type(password, "contoh");
    expect(username).toHaveValue("");
    expect(password).toHaveValue("");
    await user.click(screen.getByRole("button", { name: "Tampilkan kata sandi" }));
    expect(password).toHaveAttribute("type", "text");
    await user.click(screen.getByRole("button", { name: "Sembunyikan kata sandi" }));
    expect(password).toHaveAttribute("type", "password");
    expect(window.sessionStorage.getItem(OPERATION_DEMO_ACCESS_KEY)).toBeNull();
    expect(push).not.toHaveBeenCalled();
  });

  it("requires separate demo entry from Student and preserves Student mode on Operation exit", async () => {
    const user = userEvent.setup();
    browserStudentDemoAdapter.save({ profile: createDemoProfile(), savedIds: [] });
    const draftPage = <OperationDemoLayout><h1>Input demo</h1></OperationDemoLayout>;
    const { rerender } = render(draftPage);

    expect(screen.getByRole("link", { name: "Ke halaman masuk Operation" })).toHaveAttribute("href", "/operation/login#demo-operation");
    expect(screen.queryByRole("heading", { name: "Input demo" })).not.toBeInTheDocument();

    rerender(<OperationLoginPage />);
    await user.click(screen.getByRole("button", { name: "Coba demo Operation" }));
    expect(push).toHaveBeenCalledWith("/operation/demo");
    expect(window.sessionStorage.getItem(OPERATION_DEMO_ACCESS_KEY)).toBe("active");

    rerender(draftPage);
    const nav = within(screen.getByRole("navigation", { name: "Navigasi demo Operation" }));
    expect(nav.getByRole("link", { name: "Input Peluang" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("heading", { name: "Input demo" })).toBeVisible();
    expect(() => OpportunitiesPage()).toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    expect(() => AuditTrailPage()).toThrow("NEXT_HTTP_ERROR_FALLBACK;404");

    await user.click(screen.getByRole("button", { name: "Keluar demo" }));
    expect(screen.queryByRole("heading", { name: "Input demo" })).not.toBeInTheDocument();
    expect(replace).toHaveBeenCalledWith("/operation/login");
    expect(window.sessionStorage.getItem(OPERATION_DEMO_ACCESS_KEY)).toBeNull();
    expect(window.localStorage.getItem(STUDENT_DEMO_STORAGE_KEY)).not.toBeNull();
  });
});
