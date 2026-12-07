"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RoleBadges, StudioGuard, auth, signOut, useStudio } from "@/components/studio/auth";

const NAV = [
  { href: "/admin/comic-studio", label: "Papan Produksi" },
  { href: "/admin/comic-studio/characters", label: "Character Bible" },
  { href: "/admin/comic-studio/batik", label: "Koleksi Batik Baba" },
  { href: "/admin/comic-studio/proposals", label: "Kelulusan Watak Tambahan" },
  { href: "/admin/comic-studio/locations", label: "Perpustakaan Lokasi" },
  { href: "/admin/comic-studio/turath", label: "Adaptasi Turath" },
  { href: "/admin/comic-studio/episodes", label: "Episod & Siri" },
];

export function StudioShell({ children }: { children: React.ReactNode }) {
  return (
    <StudioGuard>
      <Frame>{children}</Frame>
    </StudioGuard>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { user } = useStudio();
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[240px_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <p className="eyebrow">Comic Studio</p>
        <nav className="mt-4 grid gap-0.5">
          {NAV.map((n) => {
            const active = n.href === "/admin/comic-studio" ? path === n.href : path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} className={`rounded-lg px-3 py-2 text-sm ${active ? "bg-surface font-medium text-fg" : "text-muted hover:text-fg"}`}>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-8 border-t border-line pt-5 text-xs text-muted">
          <p className="truncate">{user.email}</p>
          <div className="mt-2"><RoleBadges /></div>
          <button className="mt-4 underline" onClick={() => signOut(auth())}>Log keluar</button>
        </div>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
