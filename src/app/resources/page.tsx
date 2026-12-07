import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Sumber Pendidikan" };

export default function Page() {
  return <ComingSoon id="resources" phase={2} art="academy" />;
}
