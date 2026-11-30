import type { Opportunity, PublicOpportunity } from "./model";

const dayMilliseconds = 24 * 60 * 60 * 1000;
const jakartaOffsetMilliseconds = 7 * 60 * 60 * 1000;
const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});
const rupiahFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

export function formatRupiah(amount: number): string {
  return `Rp ${rupiahFormatter.format(amount)}`;
}

export function isPublicOpportunity(opportunity: Opportunity, now: number): opportunity is PublicOpportunity {
  const { publicationStatus } = opportunity;

  return (
    (publicationStatus === "published" || publicationStatus === "needs-update" || publicationStatus === "closed") &&
    Date.parse(opportunity.publishedAt) <= now
  );
}

function jakartaCalendarDay(timestamp: number) {
  return Math.floor((timestamp + jakartaOffsetMilliseconds) / dayMilliseconds);
}

type RegistrationState = {
  status: "upcoming" | "open" | "urgent" | "closed";
  daysRemaining: number;
  deadlineLabel: string;
};

export function getRegistrationState(opportunity: Opportunity, now: number): RegistrationState {
  const { publicationStatus, registrationDeadline, registrationOpensAt } = opportunity;
  const cutoff = Date.parse(registrationDeadline);

  if (publicationStatus === "closed" || cutoff <= now) {
    return { status: "closed", daysRemaining: 0, deadlineLabel: "Sudah Tutup" };
  }

  const daysRemaining = jakartaCalendarDay(cutoff) - jakartaCalendarDay(now);

  if (registrationOpensAt && Date.parse(registrationOpensAt) > now) {
    return { status: "upcoming", daysRemaining, deadlineLabel: formatDate(registrationDeadline) };
  }

  if (daysRemaining < 7) {
    return {
      status: "urgent",
      daysRemaining,
      deadlineLabel: daysRemaining === 0 ? "Tutup Hari Ini" : `Sisa ${daysRemaining} Hari`,
    };
  }

  return { status: "open", daysRemaining, deadlineLabel: formatDate(registrationDeadline) };
}

type DisplayPrice =
  | { kind: "free" | "regular"; label: string }
  | { kind: "early-bird"; label: string; regularLabel: string; discountPercent: number; endsAt: string };

export function getDisplayPrice(opportunity: Opportunity, now: number): DisplayPrice | undefined {
  if (opportunity.category === "scholarship") return;

  const { regular, earlyBird } = opportunity.price;
  if (!Number.isFinite(regular) || regular < 0) return;
  if (regular === 0) return { kind: "free", label: "Gratis" };

  const regularLabel = formatRupiah(regular);

  if (
    earlyBird &&
    earlyBird.enabled !== false &&
    earlyBird.amount >= 0 &&
    earlyBird.amount < regular &&
    Date.parse(earlyBird.endsAt) > now &&
    Number.isFinite(Date.parse(opportunity.registrationDeadline))
  ) {
    const registration = getRegistrationState(opportunity, now);
    if (registration.status === "open" || registration.status === "urgent") {
      return {
        kind: "early-bird",
        label: earlyBird.amount === 0 ? "Gratis" : formatRupiah(earlyBird.amount),
        regularLabel,
        discountPercent: Math.round(((regular - earlyBird.amount) / regular) * 100),
        endsAt: earlyBird.endsAt,
      };
    }
  }

  return { kind: "regular", label: regularLabel };
}
