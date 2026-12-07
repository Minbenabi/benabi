import type { Metadata } from "next";
import { PolicyPage } from "@/components/policy-page";
import { copyright } from "@/lib/policies";

export const metadata: Metadata = { title: "Notis Hak Cipta" };

export default function Page() {
  return <PolicyPage policy={copyright} />;
}
