import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Senarai Penerbitan" };

export default function Page() {
  return <ComingSoon id="publications" phase={2} art="research" />;
}
