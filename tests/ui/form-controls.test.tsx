import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

describe("Form controls", () => {
  it("connects an input with its label, external description, hint, and error", () => {
    render(
      <>
        <p id="privacy-note">Alamat ini tidak dipublikasikan.</p>
        <Input
          id="operator-email"
          type="email"
          label="Email"
          hint="Gunakan email institusi."
          error="Masukkan alamat email yang valid."
          aria-describedby="privacy-note"
        />
      </>,
    );

    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toHaveAttribute("id", "operator-email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(
      "Alamat ini tidak dipublikasikan. Gunakan email institusi. Masukkan alamat email yang valid.",
    );
  });

  it("gives repeated fields distinct associations and keeps input when an error changes", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <>
        <Input label="Judul" hint="Nama resmi program." />
        <Input label="Penyelenggara" hint="Nama institusi." />
      </>,
    );
    const title = screen.getByRole("textbox", { name: "Judul" });
    const organizer = screen.getByRole("textbox", { name: "Penyelenggara" });
    expect(title.id).not.toBe(organizer.id);
    expect(title).toHaveAccessibleDescription("Nama resmi program.");
    expect(organizer).toHaveAccessibleDescription("Nama institusi.");

    await user.type(title, "Program Baru");

    rerender(
      <>
        <Input label="Judul" hint="Nama resmi program." error="Judul sudah digunakan." />
        <Input label="Penyelenggara" hint="Nama institusi." />
      </>,
    );
    expect(title).toHaveValue("Program Baru");
    expect(title).toHaveAccessibleDescription("Nama resmi program. Judul sudah digunakan.");
    expect(organizer).not.toHaveAttribute("aria-invalid");
  });

  it("toggles a checkbox through the keyboard and its label and respects disabled", async () => {
    const user = userEvent.setup();
    render(
      <form aria-label="Preferensi">
        <Checkbox label="Ingat saya" name="remember" value="yes" />
        <Checkbox label="Pilihan nonaktif" disabled />
      </form>,
    );

    const form = screen.getByRole<HTMLFormElement>("form", { name: "Preferensi" });
    const checkbox = screen.getByRole("checkbox", { name: "Ingat saya" });
    const disabled = screen.getByRole("checkbox", { name: "Pilihan nonaktif" });

    await user.tab();
    expect(checkbox).toHaveFocus();
    await user.keyboard(" ");
    expect(checkbox).toBeChecked();
    expect(new FormData(form).get("remember")).toBe("yes");

    await user.click(screen.getByText("Ingat saya"));
    expect(checkbox).not.toBeChecked();
    expect(new FormData(form).has("remember")).toBe(false);

    await user.click(screen.getByText("Pilihan nonaktif"));
    expect(disabled).toBeDisabled();
    expect(disabled).not.toBeChecked();
  });

  it("keeps multiline input, native option selection, and form submission values", async () => {
    const user = userEvent.setup();
    render(
      <form aria-label="Informasi program">
        <Textarea label="Deskripsi" name="description" required />
        <Select label="Format" hint="Pilih satu format." name="format" defaultValue="online">
          <option value="online">Online</option>
          <option value="hybrid">Hybrid</option>
        </Select>
      </form>,
    );

    const form = screen.getByRole<HTMLFormElement>("form", { name: "Informasi program" });
    const description = screen.getByRole("textbox", { name: "Deskripsi" });
    const format = screen.getByRole("combobox", { name: "Format" });

    expect(description).toBeRequired();
    expect(format).toHaveAccessibleDescription("Pilih satu format.");
    expect(format).toHaveValue("online");
    await user.type(description, "Sesi 1{Enter}Sesi 2");
    await user.selectOptions(format, "hybrid");

    const values = new FormData(form);
    expect(values.get("description")).toBe("Sesi 1\nSesi 2");
    expect(values.get("format")).toBe("hybrid");
  });
});
