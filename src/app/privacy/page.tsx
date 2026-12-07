import type { Metadata } from "next";
import { PolicyPage } from "@/components/policy-page";
import { privacy } from "@/lib/policies";

export const metadata: Metadata = { title: "Notis Privasi" };

export default function Page() {
  return <PolicyPage policy={privacy} />;
}
