import type { Metadata } from "next";
import { Suspense } from "react";
import { StudioShell } from "./shell";

export const metadata: Metadata = { title: "Comic Studio", robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  // Studio is fully client-rendered behind auth; Suspense lets dynamic routes stream.
  return (
    <Suspense fallback={<p className="p-10 text-muted">Memuatkan Comic Studio…</p>}>
      <StudioShell>{children}</StudioShell>
    </Suspense>
  );
}
