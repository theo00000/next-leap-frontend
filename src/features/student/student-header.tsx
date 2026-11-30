import Link from "next/link";
import { Container } from "@/components/ui/container";
import { StudentAccountActions } from "./student-account-actions";
import { StudentNavigation } from "./student-navigation";
import { StudentWordmark } from "./student-wordmark";

export function StudentHeader() {
  return (
    <header className="border-b border-border bg-surface">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-20 focus:rounded-control focus:bg-surface focus:px-4 focus:py-3 focus:font-bold"
      >
        Lewati ke konten utama
      </a>
      <Container className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 py-2 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-x-4 lg:py-3.5">
        <Link href="/" aria-label="Next Leap" className="inline-flex min-h-12 w-fit max-w-full items-center rounded-control">
          <StudentWordmark />
        </Link>
        <StudentNavigation />
        <div className="col-start-2 row-start-1 flex items-center justify-self-end gap-1 sm:gap-2 lg:col-start-3">
          <StudentAccountActions />
        </div>
      </Container>
    </header>
  );
}
