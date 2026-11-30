import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { createDemoProfile, type StudentProfile } from "@/features/student/demo/model";
import { StudentProfileForm } from "@/features/student/student-profile-form";

const emptyProfile: StudentProfile = {
  ...createDemoProfile(),
  university: "",
  educationLevel: "",
  major: "",
  semesterRange: "",
  gpa: null,
  interests: [],
  preferredCategories: [],
  onboardingCompleted: false,
};

const readyAcademics: StudentProfile = {
  ...emptyProfile,
  educationLevel: "S1",
  major: "Sistem Informasi",
  semesterRange: "Sem 3–4",
};

const completionButton = () => screen.getByRole("button", { name: "Simpan & Lihat Rekomendasi Top Picks" });

it("requires level, major and semester while allowing GPA to remain empty", async () => {
  const user = userEvent.setup();
  const save = vi.fn();
  render(<StudentProfileForm initialProfile={emptyProfile} onSave={save} />);

  const level = screen.getByRole("combobox", { name: "Jenjang pendidikan" });
  const major = screen.getByRole("textbox", { name: "Jurusan atau program studi" });
  const semester = screen.getByRole("combobox", { name: "Rentang semester" });
  const progress = screen.getByRole<HTMLProgressElement>("progressbar", { name: "Progres profil" });
  const startingProgress = progress.value;

  await user.click(completionButton());
  expect(save).not.toHaveBeenCalled();
  expect(level).toHaveFocus();
  expect(level).toBeInvalid();
  expect(major).toHaveAccessibleDescription("Isi jurusan atau program studi.");
  expect(semester).toHaveAccessibleDescription("Pilih rentang semester.");

  await user.selectOptions(level, "D4");
  await user.type(major, "Teknologi Rekayasa Perangkat Lunak");
  await user.selectOptions(semester, "Sem 5–6");

  expect(progress.value).toBeGreaterThan(startingProgress);
  await user.click(completionButton());
  expect(save).toHaveBeenCalledOnce();
  expect(save).toHaveBeenCalledWith({
    ...emptyProfile,
    educationLevel: "D4",
    major: "Teknologi Rekayasa Perangkat Lunak",
    semesterRange: "Sem 5–6",
    onboardingCompleted: true,
  });
});

it("reports invalid GPA and accepts a decimal comma on the 4.00 scale", async () => {
  const user = userEvent.setup();
  const save = vi.fn();
  render(<StudentProfileForm initialProfile={readyAcademics} onSave={save} />);

  const gpa = screen.getByRole("textbox", { name: "IPK terakhir (opsional)" });
  await user.type(gpa, "4,01");
  await user.click(completionButton());
  expect(save).not.toHaveBeenCalled();
  expect(gpa).toHaveFocus();
  expect(gpa).toBeInvalid();
  expect(gpa).toHaveAccessibleDescription(/Masukkan IPK antara 0,00 dan 4,00/);

  await user.clear(gpa);
  await user.type(gpa, "3,75");
  await user.click(completionButton());
  expect(save).toHaveBeenCalledWith({ ...readyAcademics, gpa: 3.75, onboardingCompleted: true });
});

it("supports interest chips, an additive custom interest, and category selection", async () => {
  const user = userEvent.setup();
  const save = vi.fn();
  render(<StudentProfileForm initialProfile={readyAcademics} onSave={save} />);

  const software = screen.getByRole("button", { name: "Software Engineering" });
  await user.click(software);
  expect(software).toHaveAttribute("aria-pressed", "true");

  const customInterest = screen.getByRole("textbox", { name: "Minat tambahan (opsional)" });
  await user.type(customInterest, "Ekonomi Sirkular{Enter}");
  expect(screen.getByRole("button", { name: "Ekonomi Sirkular" })).toHaveAttribute("aria-pressed", "true");
  await user.type(customInterest, "ekonomi sirkular{Enter}");
  expect(screen.getAllByRole("button", { name: /ekonomi sirkular/i })).toHaveLength(1);
  expect(save).not.toHaveBeenCalled();

  await user.click(screen.getByRole("checkbox", { name: "Beasiswa" }));
  await user.click(screen.getByRole("checkbox", { name: "Upskilling" }));
  expect(screen.getByRole("checkbox", { name: "Beasiswa" })).toBeChecked();

  await user.click(completionButton());
  expect(save).toHaveBeenCalledWith({
    ...readyAcademics,
    interests: ["Software Engineering", "Ekonomi Sirkular"],
    preferredCategories: ["scholarship", "upskilling"],
    onboardingCompleted: true,
  });
});

it.each(["Simpan & Lanjut Nanti", "Lewati dulu, atur nanti di profil"])(
  "%s preserves valid input on an incomplete profile",
  async (action) => {
    const user = userEvent.setup();
    const save = vi.fn();
    render(<StudentProfileForm initialProfile={emptyProfile} onSave={save} />);

    const major = screen.getByRole("textbox", { name: "Jurusan atau program studi" });
    await user.type(major, "Desain Interaksi");
    await user.click(screen.getByRole("button", { name: action }));

    expect(save).toHaveBeenCalledOnce();
    expect(save).toHaveBeenCalledWith({ ...emptyProfile, major: "Desain Interaksi" });
    expect(major).toHaveValue("Desain Interaksi");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  },
);
