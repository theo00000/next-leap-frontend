import Image from "next/image";

export function StudentWordmark() {
  return (
    <span className="inline-flex items-center gap-2 font-heading text-lg font-bold tracking-tight sm:text-lead">
      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-control border border-border bg-surface shadow-tactile sm:size-9">
        <span className="relative block h-[13px] w-8 overflow-hidden mix-blend-multiply">
          {/* Clip the small mark from the original asset and render the wordmark as text. */}
          <Image
            src="/brand/next-leap-mark.jpg"
            width={64}
            height={64}
            alt=""
            unoptimized
            className="absolute -top-[29px] -left-[35px] size-[88px] max-w-none"
          />
        </span>
      </span>
      <span className="text-secondary">Next<span className="text-foreground sm:text-primary-shadow">Leap</span></span>
    </span>
  );
}
