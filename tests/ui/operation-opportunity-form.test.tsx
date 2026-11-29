import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OperationOpportunityForm } from "@/features/operation/operation-opportunity-form";
import { createOpportunityDraft } from "@/features/operation/opportunity-draft";

const now = Date.parse("2026-11-29T12:00:00+07:00");

function renderForm(initialDraft = createOpportunityDraft(), initialPosterSrc?: string, editing = false) {
  const user = userEvent.setup({ applyAccept: false });
  const save = vi.fn();
  const publish = vi.fn();
  const rendered = render(
    <OperationOpportunityForm
      initialDraft={initialDraft}
      initialPosterSrc={initialPosterSrc}
      editing={editing}
      allowDraftSave={!editing}
      lockCategory={editing}
      now={now}
      onSaveDraftAction={save}
      onPublishAction={publish}
    />,
  );
  return { user, save, publish, ...rendered };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Operation opportunity form", () => {
  it("updates the shared card safely while details are incomplete and keeps it read-only", async () => {
    const { user } = renderForm();
    const preview = within(screen.getByRole("complementary", { name: "Pratinjau kartu" }));
    expect(preview.getByText("Poster belum tersedia")).toBeVisible();
    expect(preview.getByText("Tenggat belum diisi")).toBeVisible();
    expect(preview.getByText("Biaya belum diisi atau belum valid")).toBeVisible();

    await user.type(screen.getByLabelText("Judul resmi program"), "Lomba Contoh");
    await user.type(screen.getByLabelText("Penyelenggara"), "Tim Demo");
    await user.type(screen.getByLabelText("Biaya reguler (Rp)"), "0");
    fireEvent.change(screen.getByLabelText("Batas akhir registrasi"), { target: { value: "2026-12-01" } });
    await user.type(screen.getByLabelText("Catatan internal (opsional)"), "Catatan pengerjaan");

    expect(preview.getByRole("heading", { name: "Lomba Contoh" })).toBeVisible();
    expect(preview.getByText("Tim Demo")).toBeVisible();
    expect(preview.getByText("Gratis")).toBeVisible();
    expect(preview.getByText("Sisa 2 Hari")).toBeVisible();
    expect(preview.queryByText("Catatan pengerjaan")).toBeNull();
    expect(preview.queryByRole("link")).toBeNull();
    expect(preview.queryByRole("button")).toBeNull();
    expect(screen.getByText("12/100 karakter")).toBeVisible();
  });

  it("saves an incomplete draft and focuses a required field when publication is attempted", async () => {
    const { user, save, publish } = renderForm();
    await user.click(screen.getByRole("button", { name: "Simpan Draf" }));
    expect(save).toHaveBeenCalledWith(createOpportunityDraft(), undefined);
    expect(screen.getByRole("status")).toHaveTextContent("Draf demo disimpan di peramban ini.");

    await user.click(screen.getByRole("button", { name: "Terbitkan Peluang" }));
    const title = screen.getByLabelText("Judul resmi program");
    expect(title).toHaveFocus();
    expect(title).toBeInvalid();
    expect(title).toHaveAccessibleDescription(/Isi judul resmi peluang/);
    expect(screen.getByRole("alert")).toHaveTextContent("Periksa isian yang ditandai");
    expect(publish).not.toHaveBeenCalled();
  });

  it("switches category-specific fields and avoids assuming an upskilling delivery format", async () => {
    const { user } = renderForm();
    const category = screen.getByLabelText("Kategori");
    const preview = within(screen.getByRole("complementary", { name: "Pratinjau kartu" }));
    await user.selectOptions(category, "scholarship");
    expect(screen.queryByLabelText("Biaya reguler (Rp)")).toBeNull();
    expect(screen.getByRole("group", { name: "Jenjang yang diterima (wajib)" })).toBeVisible();
    await user.selectOptions(screen.getByLabelText("Tipe beasiswa"), "Student Exchange");
    expect(screen.getByLabelText("Negara tujuan")).toBeRequired();
    expect(preview.getByText("Student Exchange")).toBeVisible();

    await user.selectOptions(category, "upskilling");
    expect(screen.getByLabelText("Format program")).toHaveValue("");
    expect(screen.getByLabelText("Batas akhir registrasi")).toHaveAccessibleDescription("Jika kosong, gunakan tanggal pelaksanaan.");
    expect(preview.getByText("Format pelaksanaan belum diisi")).toBeVisible();
    await user.selectOptions(screen.getByLabelText("Format program"), "Bootcamp Intensif");
    await user.selectOptions(screen.getByLabelText("Format pelaksanaan"), "Hybrid");
    expect(screen.getByLabelText("Lokasi atau tautan acara")).toBeRequired();
    expect(preview.getByText("Bootcamp Intensif · Hybrid")).toBeVisible();
  });

  it("checks poster dimensions and uses separate local preview and persisted image sources", async () => {
    const validPicture = "data:image/jpeg;base64,cG9zdGVy";
    const revoke = vi.fn();
    const create = vi.fn().mockReturnValueOnce("blob:poster-salah").mockReturnValueOnce("blob:poster-lokal");
    vi.stubGlobal("URL", class extends URL {
      static createObjectURL = create;
      static revokeObjectURL = revoke;
    });
    let height = 1080;
    vi.stubGlobal("Image", class {
      naturalWidth = 1080;
      naturalHeight = height;

      decode() {
        return Promise.resolve();
      }
    });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => ({
      drawImage: vi.fn(),
      fillRect: vi.fn(),
    }) as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(validPicture);

    const { user, save } = renderForm();
    const poster = screen.getByLabelText("Poster");
    await user.upload(poster, new File(["gif"], "test.gif", { type: "image/gif" }));
    expect(poster).toHaveAccessibleDescription(/Gunakan berkas JPG atau PNG/);
    expect(create).not.toHaveBeenCalled();

    await user.upload(poster, new File(["gif"], "test.png", { type: "image/png" }));
    expect(await screen.findByText(/Isi berkas harus sesuai/)).toBeVisible();
    expect(create).not.toHaveBeenCalled();

    const selected = new File([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], "poster.png", { type: "image/png" });
    await user.upload(poster, selected);
    expect(await screen.findByText(/Gunakan poster dengan rasio 4:5/)).toBeVisible();
    expect(screen.queryByRole("img", { name: "Poster peluang contoh" })).toBeNull();
    height = 1350;
    await user.upload(poster, selected);
    expect(await screen.findByText(/Rasio sesuai/)).toBeVisible();
    expect(screen.getByRole("img", { name: "Poster peluang contoh" })).toHaveAttribute("src", "blob:poster-lokal");
    expect(revoke).toHaveBeenCalledWith("blob:poster-salah");
    await user.click(screen.getByRole("button", { name: "Simpan Draf" }));
    expect(save).toHaveBeenLastCalledWith(expect.objectContaining({
      poster: { type: "image/png", size: selected.size, width: 1080, height: 1350 },
    }), validPicture);

    await user.click(screen.getByRole("button", { name: "Hapus poster" }));
    expect(revoke).toHaveBeenCalledWith("blob:poster-lokal");
    expect(screen.queryByRole("img", { name: "Poster peluang contoh" })).toBeNull();
  });

  it("keeps the stored category fixed during edit", () => {
    renderForm(createOpportunityDraft("scholarship"), undefined, true);
    expect(screen.getByRole("heading", { name: "Edit Data Peluang" })).toBeVisible();
    expect(screen.getByLabelText("Kategori")).toBeDisabled();
    expect(screen.getByLabelText("Kategori")).toHaveValue("scholarship");
    expect(screen.queryByRole("button", { name: "Simpan Draf" })).toBeNull();
  });
});
