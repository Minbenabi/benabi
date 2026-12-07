import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Inovasi Digital" };

export default function Page() {
  return <ComingSoon id="innovations" phase={2} art="innovations" />;
}
