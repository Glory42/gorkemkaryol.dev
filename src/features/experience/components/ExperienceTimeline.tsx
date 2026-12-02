import { CompanyLink } from "@/features/experience/components/CompanyLink";
import type { ExperienceItem } from "@/features/experience/timeline";

interface Props {
  items: ExperienceItem[];
}

export function ExperienceTimeline({ items }: Props) {
  return (
    <ol className="stagger m-0 flex list-none flex-col p-0">
      {items.map((item) => (
        <li
          key={`${item.role}-${item.company}`}
          className="group grid gap-3 border-b border-[rgba(255,255,255,0.04)] py-6 last:border-b-0 sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-8"
        >
          <div className="min-w-0">
            <p className="mono text-[13px] text-accent/[0.75]">
              <CompanyLink item={item} />
            </p>
            {item.type && (
              <span className="mono mt-2 inline-block border border-accent/[0.25] px-2 py-[2px] text-[11px] tracking-[0.04em] text-accent/[0.65]">
                {item.type}
              </span>
            )}
            <p className="mono mt-2 whitespace-nowrap text-[12px] leading-[1.4] text-accent/[0.6]">
              {item.date}
            </p>
          </div>

          <div className="relative min-w-0 sm:border-l sm:border-[rgba(255,255,255,0.06)] sm:pl-8">
            <span className="absolute -left-[3px] top-1.5 hidden h-1.5 w-1.5 rounded-full bg-accent sm:block" />

            <h3 className="text-[16px] font-bold leading-[1.25] text-white transition-colors duration-150 group-hover:text-accent">
              {item.role}
            </h3>

            <p className="mono mt-2 text-[11px] leading-[1.5] text-accent/[0.75]">
              {item.impact.join(" · ")}
            </p>

            <ul className="mb-3 ml-0 mt-3 max-w-[80ch] list-none space-y-[5px] p-0">
              {item.description.map((line) => (
                <li key={line} className="flex items-start gap-3">
                  <span className="mono mt-[3px] shrink-0 text-[12px] text-fg-4">–</span>
                  <span className="text-[13px] leading-[1.65] text-fg-2">{line}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-[5px]">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="mono border border-accent/[0.22] px-1.5 py-[2px] text-[11px] tracking-[0.04em] text-accent/[0.65]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
