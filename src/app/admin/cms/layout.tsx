import type { Metadata } from "next";
import { Suspense } from "react";
import { CmsShell } from "./shell";

export const metadata: Metadata = { title: "CMS", robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-10 text-muted">Memuatkan CMS…</p>}>
      <CmsShell>{children}</CmsShell>
    </Suspense>
  );
}
