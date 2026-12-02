import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { TerminalPrompt } from "@/components/layout/page";
import { pageHead } from "@/lib/page-head";
import { ExperienceTimeline } from "@/features/experience/components/ExperienceTimeline";
import { volunteeringExperiences, workExperiences } from "@/features/experience/timeline";
import { contactItems } from "@/lib/profile";
import { SectionHeader } from "@/components/ui/SectionHeader";

const CV = contactItems.find((item) => item.icon === "file");
const COMPANY_COUNT = new Set(workExperiences.map((item) => item.company)).size;

export const Route = createFileRoute("/experience")({
  head: () =>
    pageHead("Experience", "Work and community timeline of Gorkem Karyol.", "/experience"),
  component: ExperiencePage,
});

function ExperiencePage() {
  return (
    <PageShell>
      <section className="mx-auto max-w-[1080px]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <TerminalPrompt cmd="ls ./experience" />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="mono text-[11px] text-accent/[0.65]">
              {workExperiences.length} roles · {COMPANY_COUNT} companies ·{" "}
              {volunteeringExperiences.length} community
            </p>
            {CV && (
              <a
                href={CV.href}
                download
                className="focus-ring mono inline-flex items-center gap-1.5 text-[11px] text-fg-4 no-underline transition-colors hover:text-accent"
              >
                <Download size={11} aria-hidden="true" />
                download CV
              </a>
            )}
          </div>
        </div>

        <SectionHeader
          label="./experience/work"
          meta={
            <>
              {" "}
              — <span className="text-accent/[0.65]">{workExperiences.length}</span>
            </>
          }
          className="mb-2"
        />
        <ExperienceTimeline items={workExperiences} />

        <SectionHeader
          label="./experience/volunteering"
          meta={
            <>
              {" "}
              — <span className="text-accent/[0.65]">{volunteeringExperiences.length}</span>
            </>
          }
          className="mb-2 mt-10"
        />
        <ExperienceTimeline items={volunteeringExperiences} />
      </section>
    </PageShell>
  );
}
