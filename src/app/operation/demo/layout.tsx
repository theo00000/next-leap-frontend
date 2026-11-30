import type { Metadata } from "next";
import type { ReactNode } from "react";
import { OperationDemoShell } from "@/features/operation/operation-demo-shell";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function OperationDemoLayout({ children }: { children: ReactNode }) {
  return <OperationDemoShell>{children}</OperationDemoShell>;
}
