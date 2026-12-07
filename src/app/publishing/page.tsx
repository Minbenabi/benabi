import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Pusat Penerbitan Digital" };

export default function Page() {
  return <ComingSoon id="publishing" phase={3} art="research" />;
}
