import { workExperiences } from "@/features/experience/timeline";
import { manualProjects } from "@/features/projects/manual-projects";
import type { ProjectCard } from "@/features/projects/projects";
import { contactItems, profile } from "@/lib/profile";
import { absoluteUrl } from "@/lib/site";

function clean(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function projectUrl(name: string): string {
  return absoluteUrl(`/projects/${encodeURIComponent(name)}`);
}

function manualProjectLine(project: (typeof manualProjects)[number]): string {
  return `- [${project.name}](${projectUrl(project.name)}): ${clean(project.description)} Live at ${project.live}.`;
}

function catalogProjectLine(card: ProjectCard): string {
  const description = clean(card.description) || "Project write-up and links.";
  const live = card.live ? ` Live at ${card.live}.` : "";
  return `- [${card.name}](${projectUrl(card.name)}): ${description}${live}`;
}

function experienceLine(item: (typeof workExperiences)[number]): string {
  const company = item.url ? `[${item.company}](${item.url})` : item.company;
  const summary = clean(item.description[0] ?? item.impact.join(", "));
  return `- **${item.role}**, ${company} (${item.date}): ${summary}`;
}

function contactUrl(href: string): string {
  if (/^(https?:|mailto:)/.test(href)) return href;
  return absoluteUrl(href);
}

const pages = [
  {
    path: "/",
    label: "Home",
    description:
      "Who I am, current work at KaBooom and Interis, showcase and contributed projects, experience, and setup.",
  },
  {
    path: "/projects",
    label: "Projects",
    description:
      "Featured and contributed projects with case studies, plus GitHub contribution activity.",
  },
  {
    path: "/experience",
    label: "Experience",
    description: "Work and community timeline.",
  },
  {
    path: "/interests",
    label: "Interests",
    description: "Currently reading and watching, and favorite albums.",
  },
  {
    path: "/playground",
    label: "Playground",
    description: "Small web toys and experiments: games, NASA feed, edge info and a tiny shell.",
  },
  {
    path: "/sitemap.xml",
    label: "Sitemap",
    description: "XML index of every page on the site.",
  },
] as const;

export function renderLlmsTxt(projectCards: ProjectCard[] = []): string {
  const seen = new Set(manualProjects.map((project) => project.name.toLowerCase()));
  const extraProjects = projectCards.filter((card) => {
    const key = card.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const lines = [
    `# ${profile.name}`,
    "",
    `> Full-stack engineer in ${profile.location}. Founding engineer at KaBooom, a live multiplayer quiz platform, and building and running Interis on my own. I build web apps end to end in TypeScript. Open to full-time and freelance work.`,
    "",
    "## Pages",
    "",
    ...pages.map((page) => `- [${page.label}](${absoluteUrl(page.path)}): ${page.description}`),
    "",
    "## Projects",
    "",
    ...manualProjects.map(manualProjectLine),
    ...extraProjects.map(catalogProjectLine),
    "",
    "## Experience",
    "",
    ...workExperiences.map(experienceLine),
    "",
    "## Contact",
    "",
    ...contactItems.map((item) => `- [${item.label}](${contactUrl(item.href)})`),
  ];

  return `${lines.join("\n")}\n`;
}
