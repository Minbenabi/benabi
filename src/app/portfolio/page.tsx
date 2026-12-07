import type { Metadata } from "next";
import { ProfileView } from "@/components/profile-view";

export const metadata: Metadata = {
  title: "Profil & CV Akademik",
  description: "Kelayakan akademik, jawatan profesional, penyelidikan dan kepimpinan Abdul Muhaimin bin Abirerah.",
};

export default function Page() {
  return <ProfileView lang="ms" />;
}
