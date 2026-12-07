import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Perpustakaan Saya" };

export default function Page() {
  return <ComingSoon id="library" phase={4} art="jawi" />;
}
