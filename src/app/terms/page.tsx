import type { Metadata } from "next";
import { PolicyPage } from "@/components/policy-page";
import { terms } from "@/lib/policies";

export const metadata: Metadata = { title: "Terma Penggunaan" };

export default function Page() {
  return <PolicyPage policy={terms} />;
}
