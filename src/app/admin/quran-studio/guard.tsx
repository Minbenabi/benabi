"use client";

import { RoleGuard, useStudio } from "@/components/studio/auth";
import { isQuranEditor, isQuranPublisher, isQuranStaff, isTajwidReviewer, type QuranClaims } from "@/lib/quran/model";

export function QuranStudioGuard({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allow={(c) => isQuranStaff(c as QuranClaims)} area="BENABI Quran Studio" roleHint="quranEditor">
      {children}
    </RoleGuard>
  );
}

export function useQuranStudio() {
  const { user, claims } = useStudio();
  const c = claims as QuranClaims;
  return { user, claims: c, editor: isQuranEditor(c), reviewer: isTajwidReviewer(c), publisher: isQuranPublisher(c) };
}
