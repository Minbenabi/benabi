import type { Metadata } from "next";
import { ProfileView } from "@/components/profile-view";

export const metadata: Metadata = {
  title: "Academic Profile — Abdul Muhaimin bin Abirerah",
  description:
    "Educator, researcher and digital education innovator: qualifications, professional roles and research on Quran and Sunnah-based youth character development in the age of AI.",
  alternates: { languages: { ms: "/portfolio", en: "/academic-profile" } },
};

export default function Page() {
  return <ProfileView lang="en" />;
}
