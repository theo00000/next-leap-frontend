import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type FormEvent } from "react";
import { describe, expect, it, vi } from "vitest";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";

describe("Button", () => {
  it("activates from the keyboard and submits only when requested", async () => {
    const user = userEvent.setup();
    const onDraft = vi.fn();
    const onSubmit = vi.fn((event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
    });

    render(
      <form onSubmit={onSubmit}>
        <Button variant="secondary" onClick={onDraft}>
          Simpan draf
        </Button>
        <Button type="submit">Terbitkan</Button>
      </form>,
    );

    const draft = screen.getByRole("button", { name: "Simpan draf" });
    await user.tab();
    expect(draft).toHaveFocus();
    await user.keyboard("[Space]");
    expect(onDraft).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Terbitkan" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("skips a disabled button in the tab order and blocks its click", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <>
        <Button disabled onClick={onClick}>
          Simpan
        </Button>
        <Button>Batal</Button>
      </>,
    );

    const disabled = screen.getByRole("button", { name: "Simpan" });
    expect(disabled).toBeDisabled();
    await user.tab();
    expect(screen.getByRole("button", { name: "Batal" })).toHaveFocus();
    await user.click(disabled);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("retains its name and blocks activation while loading", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const { rerender } = render(
      <Button loading onClick={onClick}>
        Simpan
      </Button>,
    );

    const saving = screen.getByRole("button", { name: "Simpan", busy: true });
    expect(saving).toBeDisabled();
    await user.click(saving);
    expect(onClick).not.toHaveBeenCalled();

    rerender(<Button onClick={onClick}>Simpan</Button>);
    const saved = screen.getByRole("button", { name: "Simpan", busy: false });
    expect(saved).toBeEnabled();
    await user.click(saved);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("ButtonLink", () => {
  it("renders a focusable link without a nested button", async () => {
    const user = userEvent.setup();

    render(
      <ButtonLink href="/" variant="secondary">
        Kembali ke beranda
      </ButtonLink>,
    );

    const link = screen.getByRole("link", { name: "Kembali ke beranda" });
    expect(link).toHaveAttribute("href", "/");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    await user.tab();
    expect(link).toHaveFocus();
  });
});

describe("Badge", () => {
  it("identifies each category and status with visible text", () => {
    render(
      <>
        <Badge variant="competition">Lomba</Badge>
        <Badge variant="scholarship">Beasiswa</Badge>
        <Badge variant="upskilling">Upskilling</Badge>
        <Badge variant="deadline">Sisa 3 Hari</Badge>
        <Badge variant="closed">Sudah Tutup</Badge>
      </>,
    );

    for (const label of [
      "Lomba",
      "Beasiswa",
      "Upskilling",
      "Sisa 3 Hari",
      "Sudah Tutup",
    ]) {
      expect(screen.getByText(label)).toBeVisible();
    }
  });
});

describe("Chip", () => {
  it("supports keyboard changes and exposes whether its filter is pressed", async () => {
    const user = userEvent.setup();

    function CategoryFilter() {
      const [pressed, setPressed] = useState(false);

      return (
        <Chip pressed={pressed} onClick={() => setPressed(!pressed)}>
          Lomba
        </Chip>
      );
    }

    render(<CategoryFilter />);

    const chip = screen.getByRole("button", { name: "Lomba", pressed: false });
    await user.tab();
    expect(chip).toHaveFocus();
    await user.keyboard("[Space]");
    expect(
      screen.getByRole("button", { name: "Lomba", pressed: true }),
    ).toHaveFocus();
    await user.keyboard("[Enter]");
    expect(
      screen.getByRole("button", { name: "Lomba", pressed: false }),
    ).toHaveFocus();
  });
});
