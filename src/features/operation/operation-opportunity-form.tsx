"use client";

import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORY_LABELS, OPPORTUNITY_CATEGORIES } from "@/features/opportunities/model";
import { OpportunityCard } from "@/features/opportunities/opportunity-card";
import {
  DRAFT_COMPETENCIES,
  DRAFT_DELIVERY_FORMATS,
  DRAFT_EDUCATION_LEVELS,
  DRAFT_SEMESTERS,
  DRAFT_SOURCES,
  DRAFT_SUBCATEGORIES,
  DRAFT_THEMES,
  MAX_TITLE_LENGTH,
  toPreviewOpportunity,
  validatePublication,
  type DraftErrors,
  type OpportunityDraft,
} from "./opportunity-draft";
import { OperationPosterField } from "./operation-poster-field";
import "./operation-opportunity-form.css";

type DraftTextField = Exclude<{
  [Key in keyof OpportunityDraft]: OpportunityDraft[Key] extends string ? Key : never;
}[keyof OpportunityDraft], "category">;

const subcategoryLabels = {
  competition: "Sub-kategori",
  scholarship: "Tipe beasiswa",
  upskilling: "Format program",
};

const eventLabels = {
  competition: "Tanggal pelaksanaan atau pengumuman",
  scholarship: "Tanggal pengumuman (opsional)",
  upskilling: "Tanggal pelaksanaan",
};

function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="grid min-w-0 gap-3.5 p-4 sm:p-5">
      <h2 className="border-b border-border pb-2 font-heading text-lg font-bold">{title}</h2>
      {children}
    </Card>
  );
}

function ChoiceGroup({ name, label, required, options, values, error, onChange }: {
  name: string;
  label: string;
  required?: boolean;
  options: readonly string[];
  values: readonly string[];
  error?: string;
  onChange: (values: string[]) => void;
}) {
  return (
    <fieldset className="min-w-0" aria-describedby={error ? `${name}-error` : undefined}>
      <legend className="text-sm font-semibold">{label}{required && " (wajib)"}</legend>
      <div className="grid items-start gap-x-4 sm:grid-cols-2">
        {options.map((value, index) => (
          <Checkbox
            key={value}
            name={name}
            label={value}
            value={value}
            checked={values.includes(value)}
            aria-invalid={index === 0 && error ? true : undefined}
            aria-describedby={index === 0 && error ? `${name}-error` : undefined}
            onChange={(event) => onChange(event.currentTarget.checked
              ? [...values, value]
              : values.filter((selected) => selected !== value))}
          />
        ))}
      </div>
      {error && <p id={`${name}-error`} className="border-s-2 border-danger ps-2 text-sm font-semibold">{error}</p>}
    </fieldset>
  );
}

export function OperationOpportunityForm({
  initialDraft,
  initialPosterSrc,
  editing = false,
  lockCategory = false,
  allowDraftSave = true,
  publishLabel = "Terbitkan Peluang",
  now,
  onSaveDraftAction,
  onPublishAction,
}: {
  initialDraft: OpportunityDraft;
  initialPosterSrc?: string;
  editing?: boolean;
  lockCategory?: boolean;
  allowDraftSave?: boolean;
  publishLabel?: string;
  now?: number;
  onSaveDraftAction: (draft: OpportunityDraft, posterSrc?: string) => string | void;
  onPublishAction: (draft: OpportunityDraft, posterSrc?: string) => string | void;
}) {
  const form = useRef<HTMLFormElement>(null);
  const [openedAt] = useState(() => Date.now());
  const [draft, setDraft] = useState(initialDraft);
  const [posterSrc, setPosterSrc] = useState(initialPosterSrc);
  const [previewPosterSrc, setPreviewPosterSrc] = useState(initialPosterSrc);
  const [posterPending, setPosterPending] = useState(false);
  const [attemptedPublish, setAttemptedPublish] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const errors: DraftErrors = attemptedPublish ? validatePublication(draft) : {};
  const category = draft.category;
  const competition = category === "competition";
  const scholarship = category === "scholarship";
  const upskilling = category === "upskilling";
  const destinationRequired = scholarship && (draft.subcategory === "Student Exchange" || draft.subcategory === "Funding Kuliah Luar Negeri");
  const locationRequired = upskilling && (draft.deliveryFormat === "Offline" || draft.deliveryFormat === "Hybrid");
  const needsEarlyBirdDate = draft.earlyBirdPrice.trim().length > 0;
  const preview = toPreviewOpportunity(draft, previewPosterSrc);
  const previewMetadata = upskilling && !draft.deliveryFormat
    ? `${draft.subcategory ? `${draft.subcategory} · ` : ""}Format pelaksanaan belum diisi`
    : undefined;

  function update<Key extends keyof OpportunityDraft>(key: Key, value: OpportunityDraft[Key]) {
    setNotice(undefined);
    setDraft((previous) => ({ ...previous, [key]: value }));
  }

  function field(key: DraftTextField) {
    return {
      name: key,
      value: draft[key],
      error: errors[key],
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => update(key, event.currentTarget.value),
    };
  }

  function saveDraft() {
    setAttemptedPublish(false);
    const error = onSaveDraftAction(draft, posterSrc);
    setNotice(error ? { text: error, error: true } : { text: "Draf demo disimpan di peramban ini." });
  }

  function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (posterPending) return;
    setAttemptedPublish(true);
    const invalid = Object.keys(validatePublication(draft));
    if (invalid.length) {
      setNotice({ text: "Periksa isian yang ditandai sebelum menerbitkan peluang demo.", error: true });
      const fields = Array.from(form.current?.querySelectorAll<HTMLElement>("[name]") ?? []);
      fields.find((control) => invalid.includes(control.getAttribute("name") ?? ""))?.focus();
      return;
    }

    const error = onPublishAction(draft, posterSrc);
    setNotice(error ? { text: error, error: true } : {
      text: publishLabel === "Terbitkan Peluang" ? "Peluang terbit di katalog demo peramban ini." : "Perubahan demo disimpan di peramban ini.",
    });
  }

  return (
    <form ref={form} aria-label="Input peluang demo" noValidate onSubmit={publish}>
      <div className="border-b border-border pb-3">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
          <div className="min-w-0 max-w-2xl">
            <h1 className="text-section-mobile leading-tight font-bold md:text-[2rem]">{editing ? "Edit Data Peluang" : "Input Data Peluang Baru"}</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">Gunakan informasi fiktif. Draf dan penerbitan demo berlaku di peramban ini.</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {allowDraftSave && <Button variant="secondary" disabled={posterPending} onClick={saveDraft} className="max-sm:px-3 max-sm:text-sm">Simpan Draf</Button>}
            <Button type="submit" disabled={posterPending} className="max-sm:px-3 max-sm:text-sm">{publishLabel}</Button>
          </div>
        </div>
        <a href="#operation-preview" className="mt-2 inline-flex min-h-11 items-center rounded-control text-sm font-semibold text-secondary underline underline-offset-4 lg:hidden">Lihat pratinjau kartu</a>
        {notice && (
          <p role={notice.error ? "alert" : "status"} className={`mt-3 rounded-control border-s-2 px-3 py-2 text-sm font-semibold ${notice.error ? "border-danger bg-danger/5" : "border-secondary bg-secondary/5"}`}>
            {notice.text}
          </p>
        )}
      </div>

      <div className="grid min-w-0 gap-5 py-4 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,19rem)] lg:items-start xl:gap-6">
        <div className="operation-form-fields grid min-w-0 gap-4">
          <p className="text-sm text-muted-foreground">Kolom bertanda * wajib untuk terbit.</p>
          <FormSection title="Informasi peluang">
            <div className="grid items-start gap-3.5 sm:grid-cols-2">
              <Input label="Judul resmi program" required maxLength={MAX_TITLE_LENGTH} hint={`${draft.title.length}/${MAX_TITLE_LENGTH} karakter`} {...field("title")} />
              <Input label="Penyelenggara" required {...field("organizer")} />
            </div>
            <div className="grid items-start gap-3.5 sm:grid-cols-2">
              <Select
                label="Kategori"
                name="category"
                value={category}
                required
                disabled={lockCategory}
                hint={lockCategory ? "Kategori tetap untuk peluang yang sudah disimpan." : undefined}
                error={errors.category}
                onChange={(event) => {
                  const next = OPPORTUNITY_CATEGORIES.find((key) => key === event.currentTarget.value);
                  if (!next || next === category) return;
                  setNotice(undefined);
                  setDraft((previous) => ({ ...previous, category: next, subcategory: "" }));
                }}
              >
                {OPPORTUNITY_CATEGORIES.map((key) => <option key={key} value={key}>{CATEGORY_LABELS[key]}</option>)}
              </Select>
              <Select label={subcategoryLabels[category]} required {...field("subcategory")}>
                <option value="">Pilih salah satu</option>
                {DRAFT_SUBCATEGORIES[category].map((option) => <option key={option}>{option}</option>)}
              </Select>
            </div>
            {competition && <ChoiceGroup name="themes" label="Tema" required options={DRAFT_THEMES} values={draft.themes} error={errors.themes} onChange={(value) => update("themes", value)} />}
            {upskilling && (
              <>
                <div className="grid items-start gap-3.5 sm:grid-cols-2">
                  <Select label="Bidang kompetensi" required {...field("competency")}>
                    <option value="">Pilih kompetensi</option>
                    {DRAFT_COMPETENCIES.map((option) => <option key={option}>{option}</option>)}
                  </Select>
                  <Select label="Format pelaksanaan" required {...field("deliveryFormat")}>
                    <option value="">Pilih format</option>
                    {DRAFT_DELIVERY_FORMATS.map((option) => <option key={option}>{option}</option>)}
                  </Select>
                </div>
                {draft.deliveryFormat && <Input label={locationRequired ? "Lokasi atau tautan acara" : "Lokasi atau tautan acara (opsional)"} required={locationRequired} {...field("location")} />}
              </>
            )}
            {scholarship && (
              <>
                <Input label="Nilai atau tunjangan (opsional)" placeholder="Misalnya biaya kuliah penuh" {...field("funding")} />
                <Input label={destinationRequired ? "Negara tujuan" : "Negara tujuan (opsional)"} required={destinationRequired} {...field("country")} />
              </>
            )}
          </FormSection>

          <FormSection title="Poster peluang">
            <OperationPosterField
              poster={draft.poster}
              error={errors.poster}
              pending={posterPending}
              onPendingChangeAction={setPosterPending}
              onPosterChangeAction={(poster, source, previewSource) => {
                update("poster", poster);
                setPosterSrc(source);
                setPreviewPosterSrc(previewSource);
              }}
            />
          </FormSection>

          <FormSection title="Deskripsi dan persyaratan">
            <Textarea label="Deskripsi program" required {...field("description")} />
            {upskilling && <Textarea label="Kurikulum" required {...field("curriculum")} />}
            {upskilling && <Textarea label="Benefit" required {...field("benefits")} />}
            <Textarea label={upskilling ? "Persyaratan umum (opsional)" : "Persyaratan umum"} required={!upskilling} {...field("requirements")} />
            <Textarea label="Dokumen persyaratan (opsional)" hint="Masukkan satu dokumen per baris." rows={2} {...field("documents")} />
          </FormSection>

          {!upskilling && (
            <FormSection title="Kriteria kelayakan">
              <ChoiceGroup name="educationLevels" label="Jenjang yang diterima" required={scholarship} options={DRAFT_EDUCATION_LEVELS} values={draft.educationLevels} error={errors.educationLevels} onChange={(value) => update("educationLevels", value)} />
              <div className="grid items-start gap-3.5 sm:grid-cols-2">
                <Select label="Semester (opsional)" {...field("semester")}>
                  <option value="">Tanpa batasan semester</option>
                  {DRAFT_SEMESTERS.map((option) => <option key={option}>{option}</option>)}
                </Select>
                <Input label="IPK minimum (opsional)" type="number" min={0} max={4} step={0.01} {...field("minimumGpa")} />
                <Input label="Rumpun jurusan (opsional)" hint="Pisahkan dengan koma jika lebih dari satu." {...field("eligibilityMajors")} />
                <Input label="Minat (opsional)" hint="Pisahkan dengan koma jika lebih dari satu." {...field("eligibilityInterests")} />
              </div>
              {competition && (
                <div className="grid items-start gap-3.5 sm:grid-cols-2">
                  <Select label="Jenis peserta (opsional)" {...field("participantType")}>
                    <option value="">Tanpa batasan jenis peserta</option>
                    <option>Individu</option>
                    <option>Tim</option>
                  </Select>
                  {draft.participantType === "Tim" && <Input label="Jumlah anggota tim (opsional)" placeholder="Misalnya 2–3" {...field("teamSize")} />}
                </div>
              )}
            </FormSection>
          )}

          <FormSection title="Timeline kegiatan">
            <div className="grid items-start gap-3.5 sm:grid-cols-2">
              <Input label={upskilling ? "Tanggal buka pendaftaran (opsional)" : "Tanggal buka pendaftaran"} type="date" required={!upskilling} {...field("registrationOpensAt")} />
              <Input label="Batas akhir registrasi" type="date" required={!upskilling} hint={upskilling ? "Jika kosong, gunakan tanggal pelaksanaan." : undefined} {...field("registrationDeadline")} />
              <Input label={eventLabels[category]} type="date" required={!scholarship} {...field("eventDate")} />
            </div>
            {competition && (
              <fieldset className="min-w-0 space-y-3">
                <legend className="text-sm font-semibold">Tahapan seleksi (opsional)</legend>
                {errors.stages && <p id="stages-error" className="border-s-2 border-danger ps-2 text-sm font-semibold">{errors.stages}</p>}
                {draft.stages.map((stage, index) => (
                  <div key={index} className="grid items-end gap-3 rounded-control border border-border p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                    <Input label={`Nama tahap ${index + 1}`} name="stages" value={stage.label} aria-invalid={errors.stages ? true : undefined} aria-describedby={errors.stages ? "stages-error" : undefined} onChange={(event) => {
                      const label = event.currentTarget.value;
                      update("stages", draft.stages.map((item, current) => current === index ? { ...item, label } : item));
                    }} />
                    <Input label={`Tanggal tahap ${index + 1}`} type="date" value={stage.date} aria-invalid={errors.stages ? true : undefined} aria-describedby={errors.stages ? "stages-error" : undefined} onChange={(event) => {
                      const date = event.currentTarget.value;
                      update("stages", draft.stages.map((item, current) => current === index ? { ...item, date } : item));
                    }} />
                    <Button variant="secondary" type="button" aria-label={`Hapus tahap ${index + 1}`} onClick={() => update("stages", draft.stages.filter((_, current) => current !== index))}>Hapus</Button>
                  </div>
                ))}
                <Button variant="secondary" onClick={() => update("stages", [...draft.stages, { label: "", date: "" }])}>Tambah tahap</Button>
              </fieldset>
            )}
          </FormSection>

          {!scholarship && (
            <FormSection title="Biaya pendaftaran">
              <Input label="Biaya reguler (Rp)" type="number" min={0} step={1} required hint="Masukkan 0 jika gratis." {...field("regularPrice")} />
              <div className="grid items-start gap-3.5 sm:grid-cols-2">
                <Input label="Harga early bird (Rp)" type="number" min={0} step={1} {...field("earlyBirdPrice")} />
                <Input label="Batas early bird" type="date" required={needsEarlyBirdDate} {...field("earlyBirdEndsAt")} />
              </div>
              <Checkbox name="earlyBirdEnabled" label="Aktifkan early bird" checked={draft.earlyBirdEnabled} onChange={(event) => update("earlyBirdEnabled", event.currentTarget.checked)} />
              {upskilling && (
                <>
                  <Checkbox name="partnerDiscount" label="Diskon khusus Next Leap" checked={draft.partnerDiscount} onChange={(event) => update("partnerDiscount", event.currentTarget.checked)} />
                  {draft.partnerDiscount && <Textarea label="Bukti konfirmasi diskon mitra" required={draft.earlyBirdEnabled && needsEarlyBirdDate} {...field("partnerDiscountEvidence")} />}
                </>
              )}
            </FormSection>
          )}

          <FormSection title="Tautan dan catatan">
            <Input label="Tautan pendaftaran resmi" type="url" placeholder="https://" required hint="Demo memeriksa format HTTPS." {...field("registrationUrl")} />
            <Select label="Sumber informasi" required {...field("source")}>
              <option value="">Pilih sumber</option>
              {DRAFT_SOURCES.map((option) => <option key={option}>{option}</option>)}
            </Select>
            <Textarea label="Catatan internal (opsional)" hint="Hanya untuk kurasi demo." {...field("internalNotes")} />
          </FormSection>
        </div>

        <aside aria-labelledby="operation-preview" className="w-full min-w-0 space-y-2 md:max-w-sm lg:sticky lg:top-5 lg:max-w-none">
          <h2 id="operation-preview" tabIndex={-1} className="scroll-mt-5 text-lg font-bold">Pratinjau kartu</h2>
          <OpportunityCard opportunity={preview} now={now ?? openedAt} mode="preview" previewMetadata={previewMetadata} />
        </aside>
      </div>
    </form>
  );
}
