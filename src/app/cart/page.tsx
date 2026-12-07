import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Troli" };

export default function Page() {
  return <ComingSoon id="cart" phase={4} />;
}
