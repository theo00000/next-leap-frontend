import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import ProfilePage from "@/app/(student)/profile/page";
import { createDemoProfile } from "@/features/student/demo/model";
import { StudentDemoProvider } from "@/features/student/demo/provider";
import type { StudentDemoRecord } from "@/features/student/demo/storage";

const initialRecord: StudentDemoRecord = {
  profile: createDemoProfile(),
  savedIds: ["demo-lomba-ide-kota-teduh"],
};

function renderProfile(record: StudentDemoRecord | null = initialRecord) {
  const save = vi.fn();
  render(
    <StudentDemoProvider adapter={{ load: () => record, save, clear: vi.fn() }}>
      <ProfilePage />
    </StudentDemoProvider>,
  );
  return save;
}

it("invites guests to the demo before displaying any profile data", () => {
  renderProfile(null);

  expect(screen.getByRole("link", { name: "Coba demo" })).toHaveAttribute("href", "/login#demo-mahasiswa");
  expect(screen.queryByText(initialRecord.profile.displayName)).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Edit profil" })).not.toBeInTheDocument();
});

it("updates academic data and interests through the provider and shows the saved review", async () => {
  const user = userEvent.setup();
  const save = renderProfile();
  expect(screen.getByText(initialRecord.profile.displayName)).toBeVisible();
  expect(screen.getByText(initialRecord.profile.major)).toBeVisible();

  await user.click(screen.getByRole("button", { name: "Edit profil" }));
  expect(screen.getByRole("heading", { name: "Edit profil demo" })).toHaveFocus();
  const major = screen.getByRole("textbox", { name: "Jurusan atau program studi" });
  await user.clear(major);
  await user.type(major, "Desain Interaksi");
  await user.type(screen.getByRole("textbox", { name: "IPK terakhir (opsional)" }), "3,75");
  await user.click(screen.getByRole("button", { name: "Business Case" }));
  await user.click(screen.getByRole("checkbox", { name: "Beasiswa" }));
  await user.click(screen.getByRole("button", { name: "Simpan perubahan" }));

  expect(save).toHaveBeenCalledOnce();
  expect(save).toHaveBeenCalledWith({
    ...initialRecord,
    profile: {
      ...initialRecord.profile,
      major: "Desain Interaksi",
      gpa: 3.75,
      interests: [...initialRecord.profile.interests, "Business Case"],
      preferredCategories: [...initialRecord.profile.preferredCategories, "scholarship"],
    },
  });
  expect(screen.getByRole("heading", { name: "Profil demo" })).toHaveFocus();
  expect(screen.getByRole("status")).toHaveTextContent("Profil demo diperbarui.");
  expect(screen.getByText("Desain Interaksi")).toBeVisible();
  expect(screen.getByText("3,75")).toBeVisible();
  expect(screen.getByText(/Business Case/)).toBeVisible();
  expect(screen.getByText(/Beasiswa/)).toBeVisible();

  await user.click(screen.getByRole("button", { name: "Edit profil" }));
  expect(screen.getByRole("textbox", { name: "Jurusan atau program studi" })).toHaveValue("Desain Interaksi");
  expect(screen.getByRole("checkbox", { name: "Beasiswa" })).toBeChecked();
});

it("returns to the saved profile when the student cancels an edit", async () => {
  const user = userEvent.setup();
  const save = renderProfile();

  await user.click(screen.getByRole("button", { name: "Edit profil" }));
  await user.clear(screen.getByRole("textbox", { name: "Jurusan atau program studi" }));
  await user.click(screen.getByRole("button", { name: "Batal" }));

  expect(save).not.toHaveBeenCalled();
  expect(screen.getByText(initialRecord.profile.major)).toBeVisible();
  expect(screen.getByRole("heading", { name: "Profil demo" })).toHaveFocus();
});
