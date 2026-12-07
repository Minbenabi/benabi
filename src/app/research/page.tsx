import type { Metadata } from "next";
import { PageHero, heroBg } from "@/components/page-hero";
import { listResearch } from "@/lib/cms/data";
import { ResearchExplorer } from "./explorer";

export const metadata: Metadata = {
  title: "Hab Penyelidikan",
  description: "Tesis, artikel, prosiding, projek dan geran — dengan carian, penapis dan sitasi APA.",
};

export default async function Page() {
  const { items } = await listResearch();
  return (
    <section data-i18n style={heroBg}>
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-20">
        <PageHero eyebrow="research.eyebrow" emoji="🔬" title="research.title" lead="research.lead" art="research" />
        <div className="mt-12">
          <ResearchExplorer items={items} />
        </div>
      </div>
    </section>
  );
}
