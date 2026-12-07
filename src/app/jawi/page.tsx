import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Perpustakaan Jawi" };

export default function Page() {
  return <ComingSoon id="jawi" phase={3} art="jawi" />;
}
