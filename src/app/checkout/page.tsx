import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = { title: "Pembayaran" };

export default function Page() {
  return <ComingSoon id="checkout" phase={4} />;
}
