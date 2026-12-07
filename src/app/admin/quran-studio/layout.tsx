import type { Metadata } from "next";
import { Suspense } from "react";
import { QuranStudioGuard } from "./guard";

export const metadata: Metadata = { title: "Quran Studio", robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-10 text-muted">Memuatkan Quran Studio…</p>}>
      <QuranStudioGuard>{children}</QuranStudioGuard>
    </Suspense>
  );
}
