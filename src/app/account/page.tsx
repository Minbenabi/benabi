import type { Metadata } from "next";
import { PageHero, heroBg } from "@/components/page-hero";
import { Account } from "./account";

export const metadata: Metadata = { title: "Akaun Saya", robots: { index: false } };

export default function Page() {
  return (
    <section data-i18n style={heroBg}>
      <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 md:py-20">
        <PageHero eyebrow="account.eyebrow" emoji="🙂" title="account.title" center />
        <div className="mt-12"><Account /></div>
      </div>
    </section>
  );
}
