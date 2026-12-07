"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { RoleGuard, auth, signOut, useStudio } from "@/components/studio/auth";
import { isSiteAdmin, isSiteEditor, SITE_ROLE_LABELS, SITE_ROLES, type SiteClaims } from "@/lib/cms/roles";
import { refreshPublic } from "../actions";

const NAV = [
  { href: "/admin/cms", label: "Ringkasan", admin: false },
  { href: "/admin/cms/profile", label: "Profil Pengasas", admin: true },
  { href: "/admin/cms/research", label: "Hab Penyelidikan", admin: false },
  { href: "/admin/cms/articles", label: "Artikel", admin: false },
  { href: "/admin/cms/inquiries", label: "Pertanyaan Kerjasama", admin: true },
];

export function CmsShell({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allow={(c) => isSiteEditor(c as SiteClaims)} area="BENABI CMS" roleHint="editor">
      <Frame>{children}</Frame>
    </RoleGuard>
  );
}

export function useCms() {
  const { user, claims } = useStudio();
  const c = claims as SiteClaims;
  return { user, claims: c, admin: isSiteAdmin(c), editor: isSiteEditor(c) };
}

/** After a successful write: expire the public page cache for the given areas. */
export function usePublish() {
  const { user } = useStudio();
  const [note, setNote] = useState<string | null>(null);
  async function publish(areas: ("profile" | "research" | "articles")[]) {
    const token = await user.getIdToken();
    const r = await refreshPublic(token, areas);
    setNote(r.ok ? "Disimpan. Laman awam dikemas kini." : `Disimpan, tetapi laman awam belum dikemas kini: ${r.error}`);
    return r.ok;
  }
  return { publish, note, clear: () => setNote(null) };
}

function Frame({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { user, claims, admin } = useCms();
  const held = SITE_ROLES.filter((r) => claims[r]);
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[240px_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <p className="eyebrow">BENABI CMS</p>
        <nav className="mt-4 grid gap-0.5">
          {NAV.filter((n) => admin || !n.admin).map((n) => {
            const active = n.href === "/admin/cms" ? path === n.href : path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} className={`rounded-lg px-3 py-2 text-sm ${active ? "bg-surface font-medium text-fg" : "text-muted hover:text-fg"}`}>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-8 border-t border-line pt-5 text-xs text-muted">
          <p className="truncate">{user.email}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {claims.founder && <Badge>Pengasas</Badge>}
            {claims.superAdmin && <Badge>Super Admin</Badge>}
            {held.map((r) => <Badge key={r}>{SITE_ROLE_LABELS[r]}</Badge>)}
          </div>
          <button className="mt-4 underline" onClick={() => signOut(auth())}>Log keluar</button>
        </div>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full border border-gold/50 px-2 py-0.5 text-[0.65rem] tracking-wider text-gold-deep uppercase dark:text-gold">{children}</span>;
}

/** Lines ⇄ list helpers for simple textarea list editing. */
export const toLines = (xs: string[] | undefined) => (xs ?? []).join("\n");
export const fromLines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);
export const fromCsv = (s: string) => s.split(",").map((l) => l.trim()).filter(Boolean);
