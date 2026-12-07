import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Carian" };

export default function Page() {
  return <ComingSoon id="search" phase={3} art="research" />;
}
