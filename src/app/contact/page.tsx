import type { Metadata } from "next";
import { T } from "@/components/i18n";
import { InquiryForm } from "@/components/inquiry-form";
import { PageHero, heroBg } from "@/components/page-hero";
import { getProfile } from "@/lib/cms/data";
import { isEmail } from "@/lib/cms/model";

export const metadata: Metadata = { title: "Hubungi BENABI", description: "Hubungi BENABI untuk pertanyaan umum, kerjasama dan jemputan." };

export default async function Page() {
  const { profile } = await getProfile();
  const email = isEmail(profile.links.email) ? profile.links.email : "";
  return (
    <section data-i18n style={heroBg}>
      <div className="mx-auto max-w-4xl px-5 py-16 sm:px-8 md:py-20">
        <PageHero eyebrow="nav.contact" emoji="👋" title="contact.title" lead="contact.lead" />
        {email && (
          <p className="mt-8 inline-flex flex-wrap items-center gap-2 rounded-full border-2 border-sky/40 bg-surface px-5 py-2">
            <span aria-hidden>📧</span> <T k="form.email" />:{" "}
            <a href={`mailto:${email}`} dir="ltr" className="font-semibold underline decoration-sun decoration-2 underline-offset-4">{email}</a>
          </p>
        )}
        <div className="mt-10"><InquiryForm defaultType="other" /></div>
      </div>
    </section>
  );
}
