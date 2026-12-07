import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Ceramah dan Seminar" };

export default function Page() {
  return <ComingSoon id="speaking" phase={2} />;
}
