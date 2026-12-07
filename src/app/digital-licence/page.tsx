import type { Metadata } from "next";
import { PolicyPage } from "@/components/policy-page";
import { licence } from "@/lib/policies";

export const metadata: Metadata = { title: "Lesen Produk Digital" };

export default function Page() {
  return <PolicyPage policy={licence} />;
}
