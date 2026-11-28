import Link from "next/link";
import { Container } from "@/components/ui/container";
import { categoryLinks, studentAccessHref } from "./student-links";
import { StudentWordmark } from "./student-wordmark";

export function StudentFooter() {
  return (
    <footer className="border-t border-border bg-surface-hero">
      <Container className="py-10 sm:py-12">
        <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex min-h-12 items-center rounded-control">
              <StudentWordmark />
            </Link>
            <p className="max-w-72 text-sm leading-relaxed text-muted-foreground">
              Temukan kompetisi, beasiswa, dan program pengembangan keterampilan untuk mahasiswa.
            </p>
          </div>
          <nav aria-label="Kategori di footer">
            <h2 className="text-base font-bold">Eksplorasi Peluang</h2>
            <ul className="mt-2">
              {categoryLinks.map(({ href, title }) => (
                <li key={href}>
                  <Link href={href} className="inline-flex min-h-10 items-center rounded-control text-sm text-muted-foreground underline-offset-4 hover:text-secondary hover:underline focus-visible:text-secondary focus-visible:underline">
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Informasi mahasiswa">
            <h2 className="text-base font-bold">Platform Mahasiswa</h2>
            <ul className="mt-2">
              <li><Link href="/" className="inline-flex min-h-10 items-center text-sm text-muted-foreground hover:text-secondary hover:underline">Jelajahi</Link></li>
              <li><Link href={studentAccessHref} className="inline-flex min-h-10 items-center text-sm text-muted-foreground hover:text-secondary hover:underline">Masuk mahasiswa</Link></li>
            </ul>
          </nav>
        </div>
        <p className="mt-8 border-t border-border pt-5 text-xs text-muted-foreground">
          Next Leap · Katalog demo untuk eksplorasi peluang mahasiswa
        </p>
      </Container>
    </footer>
  );
}
