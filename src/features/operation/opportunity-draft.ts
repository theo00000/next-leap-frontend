import type { Opportunity, OpportunityCategory, PublicOpportunity } from "@/features/opportunities/model";

export const MAX_TITLE_LENGTH = 100;
export const MAX_POSTER_BYTES = 5 * 1024 * 1024;

export const DRAFT_SUBCATEGORIES = {
  competition: [
    "Software Development & Web/AI",
    "UI/UX & Product Design",
    "Business Case & Plan",
    "Paper LKTI & Essay Ilmiah",
    "Innovation Challenge & Hackathon",
    "Finance & Investment",
    "Debat Nasional / Internasional",
    "Olimpiade Sains & Teknologi",
  ],
  scholarship: [
    "Funding Kuliah On-Going",
    "Student Exchange",
    "Funding Kuliah Luar Negeri",
    "Beasiswa Riset / Tugas Akhir",
  ],
  upskilling: ["Bootcamp Intensif", "Webinar / Seminar Interaktif"],
} as const;

export const DRAFT_COMPETENCIES = [
  "Product Management & AI",
  "UI/UX & Product Design",
  "Software Engineering & Web3",
  "Data Science & Machine Learning",
] as const;

export const DRAFT_DELIVERY_FORMATS = ["Online", "Offline", "Hybrid"] as const;
export const DRAFT_THEMES = ["Teknologi", "Kesehatan", "Pendidikan", "SDGs"] as const;
export const DRAFT_EDUCATION_LEVELS = ["D3", "D4", "S1", "S2", "S3"] as const;
export const DRAFT_SEMESTERS = ["Sem 1–2", "Sem 3–4", "Sem 5–6", "Sem 7–8"] as const;
export const DRAFT_SOURCES = ["Akun Instagram", "Website", "Form"] as const;

export type DraftPoster = {
  type: string;
  size: number;
  width: number;
  height: number;
};

export type OpportunityDraft = {
  category: OpportunityCategory;
  title: string;
  organizer: string;
  subcategory: string;
  description: string;
  requirements: string;
  poster: DraftPoster | null;
  registrationOpensAt: string;
  registrationDeadline: string;
  eventDate: string;
  stages: { label: string; date: string }[];
  regularPrice: string;
  earlyBirdPrice: string;
  earlyBirdEndsAt: string;
  earlyBirdEnabled: boolean;
  registrationUrl: string;
  source: string;
  internalNotes: string;
  themes: string[];
  funding: string;
  country: string;
  educationLevels: string[];
  semester: string;
  minimumGpa: string;
  eligibilityMajors: string;
  eligibilityInterests: string;
  participantType: string;
  teamSize: string;
  documents: string;
  competency: string;
  deliveryFormat: string;
  location: string;
  curriculum: string;
  benefits: string;
  partnerDiscount: boolean;
  partnerDiscountEvidence: string;
};

export type DraftErrors = Partial<Record<keyof OpportunityDraft, string>>;

export function createOpportunityDraft(category: OpportunityCategory = "competition"): OpportunityDraft {
  return {
    category,
    title: "",
    organizer: "",
    subcategory: "",
    description: "",
    requirements: "",
    poster: null,
    registrationOpensAt: "",
    registrationDeadline: "",
    eventDate: "",
    stages: [],
    regularPrice: "",
    earlyBirdPrice: "",
    earlyBirdEndsAt: "",
    earlyBirdEnabled: true,
    registrationUrl: "",
    source: "",
    internalNotes: "",
    themes: [],
    funding: "",
    country: "",
    educationLevels: [],
    semester: "",
    minimumGpa: "",
    eligibilityMajors: "",
    eligibilityInterests: "",
    participantType: "",
    teamSize: "",
    documents: "",
    competency: "",
    deliveryFormat: "",
    location: "",
    curriculum: "",
    benefits: "",
    partnerDiscount: false,
    partnerDiscountEvidence: "",
  };
}

export function validatePoster(poster: DraftPoster | null): string | undefined {
  if (!poster) return "Pilih poster JPG atau PNG.";
  if (poster.type !== "image/jpeg" && poster.type !== "image/png") return "Poster harus berformat JPG atau PNG.";
  if (!(poster.size > 0 && poster.size <= MAX_POSTER_BYTES)) return "Ukuran poster harus lebih dari 0 dan maksimal 5 MB.";
  if (
    !Number.isSafeInteger(poster.width) || !Number.isSafeInteger(poster.height) ||
    poster.width <= 0 || poster.height <= 0 || poster.width * 5 !== poster.height * 4
  ) return "Gunakan poster dengan rasio 4:5, misalnya 1080 × 1350 piksel.";
}

// Date-only inputs represent calendar days in Jakarta. Deadlines run through the end of that day.
function jakartaDate(value: string, endOfDay = false): string {
  const local = value.trim();
  const parts = /^(\d{4}-\d{2}-\d{2})(?:T((?:[01]\d|2[0-3]):[0-5]\d))?$/.exec(local);
  if (!parts) return "";

  const [, day, localTime] = parts;
  const calendarCheck = new Date(`${day}T00:00:00Z`);
  if (!Number.isFinite(calendarCheck.getTime()) || calendarCheck.toISOString().slice(0, 10) !== day) return "";

  const time = localTime ? `${localTime}:00` : endOfDay ? "23:59:59.999" : "00:00:00";
  return `${day}T${time}+07:00`;
}

function decimal(value: string): number {
  const normalized = value.trim();
  return /^\d+(?:[.,]\d+)?$/.test(normalized) ? Number(normalized.replace(",", ".")) : NaN;
}

function isHttpsUrl(value: string) {
  if (!/^https:\/\/[^/\\\s?#]/i.test(value) || /[\s\\]/u.test(value) || !URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === "https:" && Boolean(url.hostname) && !url.username && !url.password;
}

function effectiveDeadline(draft: OpportunityDraft) {
  return jakartaDate(draft.registrationDeadline.trim() || (draft.category === "upskilling" ? draft.eventDate : ""), true);
}

export function validatePublication(draft: OpportunityDraft): DraftErrors {
  const errors: DraftErrors = {};
  const { category } = draft;
  const opening = Date.parse(jakartaDate(draft.registrationOpensAt));
  const deadline = Date.parse(effectiveDeadline(draft));
  const event = Date.parse(jakartaDate(draft.eventDate, category === "upskilling"));

  if (!draft.title.trim()) errors.title = "Isi judul resmi peluang.";
  else if (draft.title.trim().length > MAX_TITLE_LENGTH) errors.title = `Judul maksimal ${MAX_TITLE_LENGTH} karakter.`;
  if (!draft.organizer.trim()) errors.organizer = "Isi nama penyelenggara.";
  if (!DRAFT_SUBCATEGORIES[category].some((subcategory) => subcategory === draft.subcategory)) {
    errors.subcategory = "Pilih subkategori atau format program yang tersedia.";
  }
  if (!draft.description.trim()) errors.description = "Isi deskripsi peluang.";
  if (category !== "upskilling" && !draft.requirements.trim()) errors.requirements = "Isi persyaratan umum.";
  const posterError = validatePoster(draft.poster);
  if (posterError) errors.poster = posterError;
  if ((category !== "upskilling" || draft.registrationOpensAt.trim()) && !Number.isFinite(opening)) {
    errors.registrationOpensAt = "Isi tanggal buka pendaftaran yang valid.";
  }
  if (!Number.isFinite(deadline)) errors.registrationDeadline = "Isi tenggat pendaftaran yang valid.";
  else if (deadline < opening) errors.registrationDeadline = "Tenggat tidak boleh sebelum tanggal buka.";
  if ((category !== "scholarship" || draft.eventDate.trim()) && !Number.isFinite(event)) {
    errors.eventDate = "Isi tanggal yang valid.";
  } else if (event < opening) {
    errors.eventDate = "Tanggal ini tidak boleh sebelum tanggal buka pendaftaran.";
  }
  if (category === "upskilling" && deadline > event) {
    errors.registrationDeadline = "Tenggat tidak boleh setelah tanggal pelaksanaan.";
  }
  if (!isHttpsUrl(draft.registrationUrl.trim())) errors.registrationUrl = "Isi tautan pendaftaran yang valid dengan awalan https://.";
  if (!DRAFT_SOURCES.some((source) => source === draft.source)) errors.source = "Pilih sumber informasi.";

  if (category === "competition") {
    if (!draft.themes.some((theme) => theme.trim())) errors.themes = "Pilih setidaknya satu tema.";
    if (draft.stages.some(({ label, date }) => (label.trim() || date.trim()) && (!label.trim() || !jakartaDate(date)))) {
      errors.stages = "Isi nama dan tanggal yang valid untuk setiap tahapan yang ditambahkan.";
    }
  }
  if (category === "scholarship") {
    if (!draft.educationLevels.length || draft.educationLevels.some((level) => !DRAFT_EDUCATION_LEVELS.some((choice) => choice === level))) {
      errors.educationLevels = "Pilih setidaknya satu jenjang pendidikan yang tersedia.";
    }
    if ((draft.subcategory === "Student Exchange" || draft.subcategory === "Funding Kuliah Luar Negeri") && !draft.country.trim()) {
      errors.country = "Isi negara tujuan untuk tipe beasiswa ini.";
    }
  }
  if (category !== "upskilling" && draft.minimumGpa.trim()) {
    const gpa = decimal(draft.minimumGpa);
    if (!(gpa >= 0 && gpa <= 4)) errors.minimumGpa = "Isi IPK antara 0,00 dan 4,00.";
  }
  if (category === "upskilling") {
    if (!DRAFT_COMPETENCIES.some((competency) => competency === draft.competency)) errors.competency = "Pilih bidang kompetensi.";
    if (!DRAFT_DELIVERY_FORMATS.some((format) => format === draft.deliveryFormat)) errors.deliveryFormat = "Pilih format pelaksanaan.";
    if ((draft.deliveryFormat === "Offline" || draft.deliveryFormat === "Hybrid") && !draft.location.trim()) {
      errors.location = "Isi lokasi atau tautan acara untuk format ini.";
    }
    if (!draft.curriculum.trim()) errors.curriculum = "Isi kurikulum kegiatan.";
    if (!draft.benefits.trim()) errors.benefits = "Isi benefit kegiatan.";
  }
  if (category !== "scholarship") {
    const regular = decimal(draft.regularPrice);
    if (!Number.isFinite(regular)) errors.regularPrice = "Isi biaya reguler minimal Rp 0.";

    if (draft.earlyBirdPrice.trim() || draft.earlyBirdEndsAt.trim()) {
      const amount = decimal(draft.earlyBirdPrice);
      const end = Date.parse(jakartaDate(draft.earlyBirdEndsAt, true));
      if (!Number.isFinite(amount)) errors.earlyBirdPrice = "Isi harga early bird minimal Rp 0.";
      else if (amount >= regular) errors.earlyBirdPrice = "Harga early bird harus lebih rendah dari biaya reguler.";
      if (!Number.isFinite(end)) errors.earlyBirdEndsAt = "Isi tanggal akhir early bird yang valid.";
      else if (category === "upskilling" && end > deadline) errors.earlyBirdEndsAt = "Early bird tidak boleh berakhir setelah tenggat pendaftaran.";
    }
    if (category === "upskilling" && draft.partnerDiscount && draft.earlyBirdEnabled && draft.earlyBirdPrice.trim() && !draft.partnerDiscountEvidence.trim()) {
      errors.partnerDiscountEvidence = "Catat konfirmasi penyelenggara untuk diskon khusus Next Leap.";
    }
  }

  return errors;
}

function lines(value: string) {
  return value.split(/\r?\n/u).map((line) => line.trim()).filter(Boolean);
}

function labeledValue(label: string, value: string) {
  return value.trim() ? `${label}: ${value.trim()}` : "";
}

function publicRequirements(draft: OpportunityDraft) {
  return [
    ...lines(draft.requirements),
    draft.category !== "upskilling" ? labeledValue("Jenjang yang diterima", draft.educationLevels.join(", ")) : "",
    draft.category !== "upskilling" ? labeledValue("Semester", draft.semester) : "",
    draft.category !== "upskilling" ? labeledValue("IPK minimum", draft.minimumGpa) : "",
    draft.category !== "upskilling" ? labeledValue("Rumpun jurusan", draft.eligibilityMajors) : "",
    draft.category !== "upskilling" ? labeledValue("Minat", draft.eligibilityInterests) : "",
    draft.category === "competition" ? labeledValue("Jenis peserta", draft.participantType) : "",
    draft.category === "competition" ? labeledValue("Jumlah anggota tim", draft.teamSize) : "",
    ...lines(draft.documents),
  ].filter(Boolean);
}

function publicDescription(draft: OpportunityDraft) {
  const description = [draft.description.trim()];
  if (draft.category === "scholarship") description.push(labeledValue("Negara tujuan", draft.country));
  if (draft.category === "upskilling") {
    description.push(labeledValue("Kurikulum", draft.curriculum), labeledValue("Benefit", draft.benefits), labeledValue("Lokasi atau tautan acara", draft.location));
  }
  return description.filter(Boolean).join("\n\n");
}

function publicSchedule(draft: OpportunityDraft) {
  const event = jakartaDate(draft.eventDate);
  const schedule = draft.category === "competition"
    ? draft.stages.map(({ label, date }) => ({ label: label.trim(), date: jakartaDate(date) })).filter(({ label, date }) => label && date)
    : [];
  if (event && draft.category !== "upskilling") {
    schedule.push({ label: draft.category === "competition" ? "Pelaksanaan atau pengumuman" : "Pengumuman", date: event });
  }
  return schedule;
}

function opportunityDetails(draft: OpportunityDraft, posterSrc?: string) {
  const regular = decimal(draft.regularPrice);
  const amount = decimal(draft.earlyBirdPrice);
  const endsAt = jakartaDate(draft.earlyBirdEndsAt, true);
  const registrationDeadline = effectiveDeadline(draft);
  const earlyBird = Number.isFinite(amount) && amount < regular && endsAt &&
    (draft.category !== "upskilling" || (
      Date.parse(endsAt) <= Date.parse(registrationDeadline) && (!draft.partnerDiscount || draft.partnerDiscountEvidence.trim())
    ))
    ? { amount, endsAt, enabled: draft.earlyBirdEnabled }
    : undefined;
  const price = { regular: Number.isFinite(regular) ? regular : NaN, earlyBird };
  const details = {
    title: draft.title.trim() || "Judul belum diisi",
    organizer: draft.organizer.trim() || "Penyelenggara belum diisi",
    poster: posterSrc && draft.poster && !validatePoster(draft.poster)
      ? { src: posterSrc, alt: draft.title.trim() ? `Poster ${draft.title.trim()}` : "Poster peluang contoh" }
      : undefined,
    registrationOpensAt: jakartaDate(draft.registrationOpensAt) || undefined,
    registrationDeadline,
    registrationUrl: isHttpsUrl(draft.registrationUrl.trim()) ? draft.registrationUrl.trim() : undefined,
    description: publicDescription(draft),
    requirements: publicRequirements(draft),
    schedule: publicSchedule(draft),
    isDemo: true,
  };

  switch (draft.category) {
    case "competition":
      return { ...details, category: draft.category, subcategory: draft.subcategory || "Subkategori belum diisi", theme: draft.themes, price };
    case "scholarship":
      return { ...details, category: draft.category, scholarshipType: draft.subcategory || "Tipe beasiswa belum diisi", funding: draft.funding.trim() || undefined };
    case "upskilling":
      return {
        ...details,
        category: draft.category,
        programFormat: draft.subcategory || "Format program belum diisi",
        deliveryFormat: DRAFT_DELIVERY_FORMATS.find((format) => format === draft.deliveryFormat) ?? "Online",
        competency: draft.competency,
        eventDate: jakartaDate(draft.eventDate),
        price,
      };
  }
}

export function toPreviewOpportunity(draft: OpportunityDraft, posterSrc?: string): Opportunity {
  return { ...opportunityDetails(draft, posterSrc), id: "preview-operation-demo", publicationStatus: "draft" };
}

export function toPublishedOpportunity(
  id: string,
  draft: OpportunityDraft,
  publishedAt: string,
  posterSrc?: string,
): PublicOpportunity | null {
  if (!posterSrc || !Number.isFinite(Date.parse(publishedAt)) || Object.keys(validatePublication(draft)).length) return null;
  return { ...opportunityDetails(draft, posterSrc), id, publicationStatus: "published", publishedAt };
}
