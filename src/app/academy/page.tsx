import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Akademi" };

export default function Page() {
  return <ComingSoon id="academy" phase={5} art="academy" />;
}
