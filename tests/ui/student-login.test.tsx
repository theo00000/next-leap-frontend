import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import StudentLoginPage from "@/app/(student)/login/page";
import { StudentDemoProvider, useStudentDemo } from "@/features/student/demo/provider";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

function DemoState() {
  const { active } = useStudentDemo();
  return <p>{active ? "Demo aktif" : "Pengunjung"}</p>;
}

describe("Student login", () => {
  beforeEach(() => {
    window.localStorage.clear();
    push.mockClear();
  });

  it("explains the unavailable providers and offers an explicit fictional demo", async () => {
    const user = userEvent.setup();
    render(
      <StudentDemoProvider>
        <StudentLoginPage />
        <DemoState />
      </StudentDemoProvider>,
    );

    const google = screen.getByRole("button", { name: "Lanjutkan dengan Google" });
    const apple = screen.getByRole("button", { name: "Lanjutkan dengan Apple" });
    expect(google).toBeDisabled();
    expect(apple).toBeDisabled();
    expect(google).toHaveAccessibleDescription("Masuk dengan Google dan Apple belum tersedia.");
    expect(screen.getByText(/Dokumen resmi Syarat & Ketentuan dan Kebijakan Privasi/)).toBeVisible();
    expect(screen.getByRole("link", { name: "Kembali ke Jelajahi" })).toHaveAttribute("href", "/");
    await user.click(google);
    expect(screen.getByText("Pengunjung")).toBeVisible();
    expect(push).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Coba demo mahasiswa" }));
    expect(screen.getByText("Demo aktif")).toBeVisible();
    expect(push).toHaveBeenCalledWith("/onboarding");
  });
});
