import Link from "next/link";
import { Container } from "@/components/ui/container";
import { categoryLinks, studentAccessHref } from "./student-links";

const footerLink = "inline-flex min-h-10 items-center rounded-control text-sm text-muted-foreground underline-offset-4 hover:text-secondary hover:underline focus-visible:text-secondary focus-visible:underline";

export function StudentFooter() {
  return (
    <footer className="border-t border-border bg-surface-hero">
      <Container className="py-8 md:py-10">
        <div className="grid grid-cols-2 gap-x-5 gap-y-6 md:grid-cols-4 md:gap-x-6 lg:gap-x-8">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="inline-flex min-h-10 items-center gap-2 rounded-control font-heading text-lead font-bold tracking-tight">
              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-control bg-primary font-semibold text-on-primary shadow-tactile">NL</span>
              Next Leap
            </Link>
            <p className="mt-2 max-w-72 text-sm leading-relaxed text-muted-foreground">
              Temukan kompetisi, beasiswa, dan program pengembangan keterampilan untuk mahasiswa.
            </p>
          </div>
          <nav aria-label="Kategori di footer">
            <h2 className="text-base font-semibold">Eksplorasi Peluang</h2>
            <ul className="mt-1">
              {categoryLinks.map(({ href, title }) => (
                <li key={href}>
                  <Link href={href} className={footerLink}>
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Informasi mahasiswa">
            <h2 className="text-base font-semibold">Platform Mahasiswa</h2>
            <ul className="mt-1">
              <li><Link href="/" className={footerLink}>Jelajahi</Link></li>
              <li><Link href={studentAccessHref} className={footerLink}>Masuk mahasiswa</Link></li>
            </ul>
          </nav>
          <div className="col-span-2 md:col-span-1">
            <h2 className="text-base font-semibold">Informasi Demo</h2>
            <Link href={`${studentAccessHref}#informasi-legal`} className={`mt-1 ${footerLink}`}>Status dokumen legal</Link>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap justify-between gap-x-4 gap-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
          <p>Next Leap · STACK 2026</p>
          <p>Katalog demo untuk eksplorasi peluang mahasiswa</p>
        </div>
      </Container>
    </footer>
  );
}
