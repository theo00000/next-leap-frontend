import { OPPORTUNITY_CATEGORIES, type OpportunityCategory, type PublicOpportunity } from "@/features/opportunities/model";
import { isPublicOpportunity } from "@/features/opportunities/presentation";
import { createOpportunityDraft, toPublishedOpportunity, type OpportunityDraft } from "./opportunity-draft";

export const operationDemoDataKey = "next-leap:operation-demo-data:v1";
const changeEvent = "next-leap:operation-demo-data-changed";

const statuses = ["draft", "published", "needs-update", "hidden"] as const;
const actions = ["create-draft", "update-draft", "publish", "edit", "hide", "unhide", "delete"] as const;

export type OperationDemoRecord = {
  id: string;
  draft: OpportunityDraft;
  posterSrc?: string;
  status: (typeof statuses)[number];
  hiddenFrom?: "published" | "needs-update";
  publishedAt?: string;
  updatedAt: string;
};

export type OperationDemoAuditEvent = {
  id: string;
  opportunityId: string;
  title: string;
  category: OpportunityCategory;
  at: string;
  action: (typeof actions)[number];
  changes: { label: string; before: string; after: string }[];
};

type DemoData = { records: OperationDemoRecord[]; audit: OperationDemoAuditEvent[] };
type DemoSnapshot = DemoData & { state: "loading" | "ready" | "unavailable" };
type MutationResult = { id: string } | { error: string };

const empty: DemoData = { records: [], audit: [] };
const loading: DemoSnapshot = { ...empty, state: "loading" };
const unavailable: DemoSnapshot = { ...empty, state: "unavailable" };
let lastRaw: string | null | undefined;
let lastSnapshot: DemoSnapshot = loading;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isOneOf<const Value extends string>(choices: readonly Value[], value: unknown): value is Value {
  return choices.some((choice) => choice === value);
}

function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

function isPosterSource(value: unknown): value is string {
  return typeof value === "string" && /^data:image\/(?:jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
}

function isDraft(value: unknown): value is OpportunityDraft {
  if (!isObject(value) || !isOneOf(OPPORTUNITY_CATEGORIES, value.category)) return false;

  const defaults = createOpportunityDraft(value.category);
  return Object.entries(defaults).every(([field, defaultValue]) => {
    const stored = value[field];
    if (field === "poster") {
      return stored === null || (isObject(stored) && typeof stored.type === "string" &&
        [stored.size, stored.width, stored.height].every((part) => typeof part === "number" && Number.isFinite(part)));
    }
    if (field === "stages") {
      return Array.isArray(stored) && stored.every((stage: unknown) =>
        isObject(stage) && typeof stage.label === "string" && typeof stage.date === "string");
    }
    if (Array.isArray(defaultValue)) {
      return Array.isArray(stored) && stored.every((item: unknown) => typeof item === "string");
    }
    return typeof stored === typeof defaultValue;
  });
}

function isRecord(value: unknown): value is OperationDemoRecord {
  return isObject(value) && typeof value.id === "string" && isDraft(value.draft) &&
    isOneOf(statuses, value.status) && isIsoDate(value.updatedAt) &&
    (value.hiddenFrom === undefined || isOneOf(["published", "needs-update"], value.hiddenFrom)) &&
    (value.status === "draft" ? value.publishedAt === undefined : isIsoDate(value.publishedAt)) &&
    (value.posterSrc === undefined || isPosterSource(value.posterSrc));
}

function isAuditEvent(value: unknown): value is OperationDemoAuditEvent {
  return isObject(value) && typeof value.id === "string" && typeof value.opportunityId === "string" &&
    typeof value.title === "string" && isOneOf(OPPORTUNITY_CATEGORIES, value.category) && isIsoDate(value.at) &&
    isOneOf(actions, value.action) && Array.isArray(value.changes) && value.changes.every((change: unknown) =>
      isObject(change) && typeof change.label === "string" && typeof change.before === "string" && typeof change.after === "string");
}

export function readOperationDemo(): DemoSnapshot {
  try {
    const raw = window.localStorage.getItem(operationDemoDataKey);
    if (raw === lastRaw) return lastSnapshot;

    const value: unknown = raw ? JSON.parse(raw) : { version: 1, ...empty };
    lastRaw = raw;
    lastSnapshot = isObject(value) && value.version === 1 &&
      Array.isArray(value.records) && value.records.every(isRecord) &&
      Array.isArray(value.audit) && value.audit.every(isAuditEvent)
      ? { state: "ready", records: value.records, audit: value.audit }
      : unavailable;
    return lastSnapshot;
  } catch {
    return unavailable;
  }
}

export function operationDemoServerSnapshot() {
  return loading;
}

export function subscribeToOperationDemo(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === operationDemoDataKey || event.key === null) onChange();
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener(changeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changeEvent, onChange);
  };
}

export function getDemoPublication(record: OperationDemoRecord): PublicOpportunity | null {
  if ((record.status !== "published" && record.status !== "needs-update") || !record.publishedAt) return null;
  const opportunity = toPublishedOpportunity(record.id, record.draft, record.publishedAt, record.posterSrc);
  return opportunity && { ...opportunity, publicationStatus: record.status };
}

export function getStudentDemoCatalog(records: readonly OperationDemoRecord[], now: number): PublicOpportunity[] {
  return records.flatMap((record) => {
    const opportunity = getDemoPublication(record);
    return opportunity && isPublicOpportunity(opportunity, now) ? [opportunity] : [];
  }).sort((first, second) => Date.parse(first.registrationDeadline) - Date.parse(second.registrationDeadline));
}

const idPrefix = { competition: "L", scholarship: "B", upskilling: "U" } satisfies Record<OpportunityCategory, string>;

function nextOpportunityId(data: DemoData, category: OpportunityCategory, at: string) {
  const year = new Intl.DateTimeFormat("id-ID", { year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date(at));
  const prefix = `OPP-${year}-${idPrefix[category]}`;
  const identifiers = [...data.audit.map(({ opportunityId }) => opportunityId), ...data.records.map(({ id }) => id)];
  const lastNumber = identifiers.reduce((max, id) => {
    const number = id.startsWith(prefix) ? Number(id.slice(prefix.length)) : 0;
    return Number.isSafeInteger(number) ? Math.max(max, number) : max;
  }, 0);
  return `${prefix}${String(lastNumber + 1).padStart(3, "0")}`;
}

const auditedFields = [
  ["title", "Judul"], ["organizer", "Penyelenggara"], ["subcategory", "Subkategori"],
  ["themes", "Tema"], ["poster", "Poster"], ["description", "Deskripsi"], ["requirements", "Persyaratan"],
  ["registrationOpensAt", "Pendaftaran dibuka"],
  ["registrationDeadline", "Tenggat pendaftaran"], ["eventDate", "Pelaksanaan atau pengumuman"],
  ["regularPrice", "Biaya reguler"], ["earlyBirdPrice", "Harga early bird"], ["earlyBirdEndsAt", "Tenggat early bird"],
  ["earlyBirdEnabled", "Early bird aktif"], ["stages", "Tahapan"], ["registrationUrl", "Tautan pendaftaran"],
  ["funding", "Pendanaan"], ["country", "Negara tujuan"], ["educationLevels", "Jenjang"], ["semester", "Semester"],
  ["minimumGpa", "IPK minimum"], ["eligibilityMajors", "Rumpun jurusan"], ["eligibilityInterests", "Minat"],
  ["participantType", "Jenis peserta"], ["teamSize", "Jumlah anggota tim"], ["documents", "Dokumen"],
  ["competency", "Bidang kompetensi"], ["deliveryFormat", "Format pelaksanaan"], ["location", "Lokasi atau tautan"],
  ["curriculum", "Kurikulum"], ["benefits", "Benefit"], ["partnerDiscount", "Diskon mitra"],
  ["partnerDiscountEvidence", "Konfirmasi diskon mitra"], ["source", "Sumber informasi"],
  ["internalNotes", "Catatan internal"],
] as const satisfies readonly (readonly [keyof OpportunityDraft, string])[];

function auditValue(value: OpportunityDraft[keyof OpportunityDraft] | undefined) {
  if (Array.isArray(value)) {
    return value.map((item) => typeof item === "string" ? item : `${item.label} · ${item.date}`).join("\n");
  }
  if (value && typeof value === "object") return `${value.width} × ${value.height} px · ${value.size} byte`;
  return typeof value === "boolean" ? (value ? "Ya" : "Tidak") : value ?? "";
}

export const operationDemoStatusLabels = {
  draft: "Draf", published: "Terbit", "needs-update": "Perlu Update", hidden: "Disembunyikan",
} satisfies Record<OperationDemoRecord["status"], string>;

function saveChange(data: DemoData, before: OperationDemoRecord | undefined, after: OperationDemoRecord | undefined,
  action: OperationDemoAuditEvent["action"], at: string): MutationResult {
  const subject = after ?? before;
  if (!subject) return { error: "Peluang demo tidak ditemukan." };

  const fields = [
    { label: "Status", before: before ? operationDemoStatusLabels[before.status] : "", after: after ? operationDemoStatusLabels[after.status] : "" },
    ...auditedFields.map(([key, label]) => ({ label, before: auditValue(before?.draft[key]), after: auditValue(after?.draft[key]) })),
  ];
  const entry: OperationDemoAuditEvent = {
    id: `${subject.id}-${data.audit.length + 1}`, opportunityId: subject.id, title: subject.draft.title,
    category: subject.draft.category, at, action,
    changes: fields.filter(({ before, after }) => before !== after),
  };
  const records = before
    ? data.records.flatMap((record) => record.id !== before.id ? [record] : after ? [after] : [])
    : after ? [...data.records, after] : data.records;

  try {
    window.localStorage.setItem(operationDemoDataKey, JSON.stringify({ version: 1, records, audit: [entry, ...data.audit] }));
    window.dispatchEvent(new Event(changeEvent));
    return { id: subject.id };
  } catch {
    return { error: "Perubahan belum disimpan. Periksa penyimpanan browser dan coba lagi." };
  }
}

function requiresUpdate(previous: OpportunityDraft, next: OpportunityDraft) {
  if (next.category === "competition") return false;
  const common: (keyof OpportunityDraft)[] = ["registrationOpensAt", "registrationDeadline", "eventDate", "registrationUrl"];
  const categoryFields: (keyof OpportunityDraft)[] = next.category === "scholarship"
    ? ["requirements", "educationLevels", "semester", "minimumGpa", "eligibilityMajors", "documents", "country"]
    : ["regularPrice", "earlyBirdPrice", "earlyBirdEndsAt", "earlyBirdEnabled"];
  return [...common, ...categoryFields].some((field) => JSON.stringify(previous[field]) !== JSON.stringify(next[field]));
}

export function saveOperationDemoOpportunity({ id, draft, posterSrc, intent, now = Date.now() }: {
  id?: string;
  draft: OpportunityDraft;
  posterSrc?: string;
  intent: "draft" | "publish";
  now?: number;
}): MutationResult {
  const data = readOperationDemo();
  if (data.state !== "ready") return { error: "Data demo tidak dapat diakses di browser ini." };
  const previous = data.records.find((record) => record.id === id);
  if (id && !previous) return { error: "Peluang demo ini sudah tidak tersedia." };
  if (previous && previous.draft.category !== draft.category) return { error: "Kategori peluang yang sudah disimpan tidak dapat diubah." };
  if (intent === "draft" && previous && previous.status !== "draft") {
    return { error: "Peluang yang sudah pernah terbit hanya dapat diperbarui atau disembunyikan." };
  }
  if (posterSrc && !isPosterSource(posterSrc)) return { error: "Pratinjau poster demo tidak dapat disimpan." };

  const at = new Date(now).toISOString();
  const recordId = id ?? nextOpportunityId(data, draft.category, at);
  const publishedAt = intent === "publish" ? previous?.publishedAt ?? at : undefined;
  if (publishedAt && !toPublishedOpportunity(recordId, draft, publishedAt, posterSrc)) {
    return { error: "Lengkapi dan periksa isian wajib sebelum menerbitkan peluang demo." };
  }

  let status: OperationDemoRecord["status"] = publishedAt ? "published" : "draft";
  const needsUpdate = Boolean(publishedAt && previous?.publishedAt && (
    previous.status === "needs-update" || previous.hiddenFrom === "needs-update" || requiresUpdate(previous.draft, draft)
  ));
  let hiddenFrom: OperationDemoRecord["hiddenFrom"];
  if (previous?.status === "hidden") {
    status = "hidden";
    hiddenFrom = needsUpdate ? "needs-update" : "published";
  } else if (needsUpdate) {
    status = "needs-update";
  }
  const action = publishedAt
    ? previous?.publishedAt ? "edit" : "publish"
    : previous ? "update-draft" : "create-draft";

  return saveChange(data, previous, { id: recordId, draft, posterSrc, status, hiddenFrom, publishedAt, updatedAt: at }, action, at);
}

export function manageOperationDemoOpportunity(id: string, action: "hide" | "unhide" | "delete", now = Date.now()): MutationResult {
  const data = readOperationDemo();
  if (data.state !== "ready") return { error: "Data demo tidak dapat diakses di browser ini." };
  const record = data.records.find((candidate) => candidate.id === id);
  if (!record) return { error: "Peluang demo ini sudah tidak tersedia." };
  const at = new Date(now).toISOString();
  if (action === "delete") return saveChange(data, record, undefined, action, at);
  if (action === "hide" && (record.status === "published" || record.status === "needs-update")) {
    return saveChange(data, record, { ...record, status: "hidden", hiddenFrom: record.status, updatedAt: at }, action, at);
  }
  if (action === "unhide" && record.status === "hidden" && record.publishedAt &&
    toPublishedOpportunity(record.id, record.draft, record.publishedAt, record.posterSrc)) {
    const status = record.hiddenFrom ?? "published";
    return saveChange(data, record, { ...record, status, hiddenFrom: undefined, updatedAt: at }, action, at);
  }
  return { error: "Tindakan ini tidak tersedia untuk status peluang saat ini." };
}
