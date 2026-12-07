import type { Metadata } from "next";
import { PolicyPage } from "@/components/policy-page";
import { refund } from "@/lib/policies";

export const metadata: Metadata = { title: "Polisi Bayaran Balik" };

export default function Page() {
  return <PolicyPage policy={refund} />;
}
